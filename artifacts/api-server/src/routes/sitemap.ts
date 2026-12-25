import { Router } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { db } from "@workspace/db";
import { productsTable, articlesTable, settingsTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";

const router = Router();

/** 获取站点 base URL：优先用环境变量，其次用请求头推断 */
function getSiteUrl(req: import("express").Request): string {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  const proto = req.headers["x-forwarded-proto"] ?? req.protocol ?? "https";
  const host = req.headers["x-forwarded-host"] ?? req.headers.host ?? "localhost";
  return `${proto}://${host}`;
}

/** 转义 XML 特殊字符 */
function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** 格式化日期为 W3C Datetime（YYYY-MM-DD） */
function toW3CDate(iso: string): string {
  return iso.slice(0, 10);
}

/**
 * GET /sitemap.xml
 * 动态生成包含静态页面、所有产品、所有已发布文章的 sitemap。
 * 搜索引擎（Google、百度等）通过 robots.txt 发现此文件。
 */
router.get("/sitemap.xml", async (req, res) => {
  try {
    const base = getSiteUrl(req);

    // 静态页面
    const staticPages = [
      { loc: "/", changefreq: "weekly", priority: "1.0" },
      { loc: "/products", changefreq: "weekly", priority: "0.9" },
      { loc: "/brands", changefreq: "monthly", priority: "0.7" },
      { loc: "/industries", changefreq: "monthly", priority: "0.7" },
      { loc: "/articles", changefreq: "weekly", priority: "0.8" },
      { loc: "/about", changefreq: "monthly", priority: "0.6" },
      { loc: "/contact", changefreq: "monthly", priority: "0.6" },
    ];

    // 动态：所有产品
    const products = await db
      .select({ id: productsTable.id, name: productsTable.name, category: productsTable.category, updatedAt: productsTable.updatedAt })
      .from(productsTable)
      .orderBy(asc(productsTable.id));

    // 动态：已发布文章
    const articles = await db
      .select({ slug: articlesTable.slug, updatedAt: articlesTable.updatedAt })
      .from(articlesTable)
      .where(eq(articlesTable.published, true))
      .orderBy(asc(articlesTable.id));

    // 读取已启用的语言，只为启用的语言生成 sitemap URL
    let enabledLangs = ["en", "id", "vi", "ar"];
    try {
      const [row] = await db.select().from(settingsTable).where(eq(settingsTable.key, "enabled_languages"));
      if (row?.value) {
        enabledLangs = row.value.split(",").map(s => s.trim()).filter(Boolean);
        if (!enabledLangs.includes("en")) enabledLangs.unshift("en");
      }
    } catch { /* use default */ }
    const langs = enabledLangs.map(l => l === "en" ? "" : `/${l}`);

    const urls: string[] = [];

    // 静态页 (all languages)
    for (const page of staticPages) {
      for (const lang of langs) {
        const locPath = lang && page.loc === "/" ? lang : `${lang}${page.loc}`;
        urls.push(`
  <url>
    <loc>${escapeXml(`${base}${locPath}`)}</loc>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${lang === "" ? page.priority : "0.5"}</priority>
  </url>`);
      }
    }

    // 产品页 (all languages) — use /:category/:name URL format
    for (const p of products) {
      const catSlug = encodeURIComponent(p.category.replace(/\s+/g, '-'));
      const nameSlug = encodeURIComponent(p.name.replace(/\s+/g, '-'));
      for (const lang of langs) {
        urls.push(`
  <url>
    <loc>${escapeXml(`${base}${lang}/${catSlug}/${nameSlug}`)}</loc>
    <lastmod>${toW3CDate(p.updatedAt)}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${lang === "" ? "0.8" : "0.5"}</priority>
  </url>`);
      }
    }

    // 文章页 (all languages)
    for (const a of articles) {
      for (const lang of langs) {
        urls.push(`
  <url>
    <loc>${escapeXml(`${base}${lang}/articles/${a.slug}`)}</loc>
    <lastmod>${toW3CDate(a.updatedAt)}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${lang === "" ? "0.7" : "0.5"}</priority>
  </url>`);
      }
    }

    // 公开 Datasheet PDF 文件 (/datasheets/*.pdf)
    try {
      const _dir = typeof __dirname !== "undefined" ? __dirname : path.dirname(fileURLToPath(import.meta.url));
      const pdfDir = path.resolve(_dir, "../../ahwaz-website/dist/public/datasheets");
      if (fs.existsSync(pdfDir)) {
        const files = fs.readdirSync(pdfDir).filter((f) => f.toLowerCase().endsWith(".pdf")).sort();
        for (const f of files) {
          const stat = fs.statSync(path.join(pdfDir, f));
          urls.push(`
  <url>
    <loc>${escapeXml(`${base}/datasheets/${encodeURIComponent(f)}`)}</loc>
    <lastmod>${stat.mtime.toISOString().slice(0, 10)}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`);
        }
      }
    } catch { /* ignore pdf scan errors */ }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;

    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=3600"); // 缓存 1 小时
    res.send(xml);
  } catch (err) {
    req.log.error(err);
    res.status(500).send("<?xml version=\"1.0\"?><error>Internal server error</error>");
  }
});

/**
 * GET /robots.txt
 * 告诉搜索引擎：
 *  - 允许抓取公开页面与只读内容 API（/api/products、/api/articles、/api/settings）以便渲染 SPA
 *  - 禁止抓取 /admin 和敏感写接口
 *  - 声明 sitemap 地址
 */
router.get("/robots.txt", (req, res) => {
  const base = getSiteUrl(req);
  const content = [
    "User-agent: *",
    "Allow: /",
    "Allow: /api/products",
    "Allow: /api/articles",
    "Allow: /api/settings",
    "Disallow: /admin",
    "Disallow: /admin/",
    "Disallow: /api/admin/",
    "Disallow: /api/auth/",
    "Disallow: /api/submissions",
    "Disallow: /api/visit",
    "",
    `Sitemap: ${base}/sitemap.xml`,
  ].join("\n");

  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=86400"); // 缓存 1 天
  res.send(content);
});

export default router;
