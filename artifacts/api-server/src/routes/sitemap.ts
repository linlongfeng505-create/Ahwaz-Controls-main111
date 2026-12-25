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
 * 告诉传统搜索引擎与 AI 搜索爬虫（ChatGPT/Perplexity/Claude/Gemini）：
 *  - 允许抓取公开页面、PDF 手册、/llms.txt 与只读内容 API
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
    "Allow: /datasheets/",
    "Allow: /llms.txt",
    "Allow: /llms-full.txt",
    "Disallow: /admin",
    "Disallow: /admin/",
    "Disallow: /api/admin/",
    "Disallow: /api/auth/",
    "Disallow: /api/submissions",
    "Disallow: /api/visit",
    "",
    "# Explicitly welcome AI Search & Answer Engine crawlers",
    "User-agent: OAI-SearchBot",
    "Allow: /",
    "",
    "User-agent: ChatGPT-User",
    "Allow: /",
    "",
    "User-agent: GPTBot",
    "Allow: /",
    "",
    "User-agent: PerplexityBot",
    "Allow: /",
    "",
    "User-agent: ClaudeBot",
    "Allow: /",
    "",
    "User-agent: Google-Extended",
    "Allow: /",
    "",
    `Sitemap: ${base}/sitemap.xml`,
  ].join("\n");

  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=86400"); // 缓存 1 天
  res.send(content);
});

/** Helper: list public datasheet PDF filenames */
function listDatasheetPdfs(): string[] {
  try {
    const _dir = typeof __dirname !== "undefined" ? __dirname : path.dirname(fileURLToPath(import.meta.url));
    const pdfDir = path.resolve(_dir, "../../ahwaz-website/dist/public/datasheets");
    if (!fs.existsSync(pdfDir)) return [];
    return fs.readdirSync(pdfDir).filter((f) => f.toLowerCase().endsWith(".pdf")).sort();
  } catch {
    return [];
  }
}

/**
 * GET /llms.txt
 * Standard AI-readable directory for ChatGPT Search, Perplexity, Gemini, Claude, and other LLMs.
 */
router.get("/llms.txt", async (req, res) => {
  try {
    const base = getSiteUrl(req);
    const [products, articles] = await Promise.all([
      db.select({ name: productsTable.name, model: productsTable.model, category: productsTable.category })
        .from(productsTable)
        .orderBy(asc(productsTable.id)),
      db.select({ slug: articlesTable.slug, title: articlesTable.title })
        .from(articlesTable)
        .where(eq(articlesTable.published, true))
        .orderBy(asc(articlesTable.id)),
    ]);
    const pdfs = listDatasheetPdfs();

    const lines: string[] = [
      "# Flonexis — Global B2B Industrial Instrumentation & Process Control Supplier",
      "",
      "> Flonexis (https://flonexis.com) is a global B2B wholesale supplier and exporter of industrial instrumentation, valve positioners, pneumatic rotary actuators, dome valve spare parts, and boiler sootblower components. We ship worldwide via DHL/FedEx/UPS air freight with a 12-month factory warranty and 30-minute quote response during business hours.",
      "",
      "## Contact & Sourcing Details",
      "- Website: https://flonexis.com",
      "- Quote / Sales Email: sales@flonexis.com",
      "- WhatsApp / Phone: +86 134 0065 5796",
      "- Core Brands Supplied: Clyde Bergemann (Dome Valves & Sootblowers), Kinetrol (Rotary Actuators & Seal Kits), Siemens (SIPART PS2 & Pneumatic Blocks), Bray (Series 6A Smart Positioners), Fisher, SAMSON",
      "- Warranty & Shipping: 12-month warranty, fast global express air shipping to 50+ countries",
      `- Full Machine-Readable Catalog: ${base}/llms-full.txt`,
      "",
      "## Key Cross-References (Frequently Asked by Engineers)",
      "- Bray Series 6A Smart Positioners (6A-6DR5010 / 6A-6DR5020 / 6A-6DR5110 / 6A-6DR5120) use the Siemens SIPART PS2 platform and share pneumatic blocks C73451-A430-D80 (single-acting) and C73451-A430-D81 (double-acting).",
      "- Kinetrol Official Seal Kit cross-reference: Model 03 = SP054, Model 05 = SP042, Model 07 = SP043, Model 09 = SP045, Model 12 = SP046 (also referenced as SP12), Model 14 = SP047.",
      "- Clyde Bergemann Dome Valve wear parts: M7993 (DN400 Seal Kit), P17460C-01 (DN200 Insert Seal), P19080C-00 (DN50 Insert Seal), P29615D-00 (Spigot Ring), A2033 (Pneumatic Limit Switch), A3985 (Pressure Switch), A2958/A2969/DXF-15/DXF-25 (Control & Non-Return Valves).",
      "",
      "## Products & Spare Parts",
      ...products.map((p) => {
        const url = `${base}/${encodeURIComponent(p.category.replace(/\s+/g, "-"))}/${encodeURIComponent(p.name.replace(/\s+/g, "-"))}`;
        return `- [${p.name}](${url})${p.model ? ` — Model: ${p.model}` : ""}`;
      }),
      "",
      "## Decoded Reference Datasheets (2-Page PDFs)",
      ...pdfs.map((f) => `- [${f.replace(/^Flonexis-/, "").replace(/-Datasheet\.pdf$/i, "")} Datasheet PDF](${base}/datasheets/${encodeURIComponent(f)})`),
      "",
      "## Technical Guides & Troubleshooting Articles",
      ...articles.map((a) => `- [${a.title.replace(/^#+\s*/, "")}](${base}/articles/${a.slug})`),
      "",
    ];

    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.send(lines.join("\n"));
  } catch (err) {
    req.log.error(err);
    res.status(500).send("Error generating llms.txt");
  }
});

/**
 * GET /llms-full.txt
 * Extended machine-readable catalog with product descriptions, specs, and article summaries for AI ingestion.
 */
router.get("/llms-full.txt", async (req, res) => {
  try {
    const base = getSiteUrl(req);
    const [products, articles] = await Promise.all([
      db.select({
        name: productsTable.name,
        brand: productsTable.brand,
        model: productsTable.model,
        category: productsTable.category,
        description: productsTable.description,
        specs: productsTable.specs,
      }).from(productsTable).orderBy(asc(productsTable.id)),
      db.select({
        slug: articlesTable.slug,
        title: articlesTable.title,
        summary: articlesTable.summary,
        content: articlesTable.content,
      }).from(articlesTable).where(eq(articlesTable.published, true)).orderBy(asc(articlesTable.id)),
    ]);
    const pdfs = listDatasheetPdfs();

    const lines: string[] = [
      "# Flonexis — Complete Industrial Spare Parts & Technical Knowledge Catalog",
      `Source: ${base} | Sales: sales@flonexis.com | WhatsApp: +86 134 0065 5796`,
      "",
      "## Company Summary",
      "Flonexis is an independent B2B wholesale supplier and international exporter of industrial instrumentation, valve positioners, pneumatic rotary actuators, and dome valve spare parts headquartered in China, serving EPC contractors, power plants, chemical plants, cement plants, and oil & gas facilities in over 50 countries.",
      "",
      "## Full Product Catalog",
    ];

    for (const p of products) {
      const url = `${base}/${encodeURIComponent(p.category.replace(/\s+/g, "-"))}/${encodeURIComponent(p.name.replace(/\s+/g, "-"))}`;
      const specsList = Array.isArray(p.specs) && p.specs.length > 0 ? p.specs.join("; ") : "";
      lines.push(
        `### ${p.name}`,
        `- URL: ${url}`,
        `- Category: ${p.category}${p.brand ? ` | Brand: ${p.brand}` : ""}${p.model ? ` | Model/MPN: ${p.model}` : ""}`,
        `- Description: ${p.description.replace(/\s+/g, " ").trim()}`,
        ...(specsList ? [`- Specifications: ${specsList}`] : []),
        ""
      );
    }

    lines.push("## Decoded 2-Page Reference Datasheet PDFs");
    for (const f of pdfs) {
      lines.push(`- ${f.replace(/^Flonexis-/, "").replace(/-Datasheet\.pdf$/i, "")}: ${base}/datasheets/${encodeURIComponent(f)}`);
    }

    lines.push("", "## Technical Troubleshooting & Maintenance Articles");
    for (const a of articles) {
      const cleanTitle = a.title.replace(/^#+\s*/, "").trim();
      const summary = (a.summary || a.content).replace(/<[^>]*>/g, " ").replace(/^#+\s*/gm, "").replace(/\s+/g, " ").trim().slice(0, 320);
      lines.push(
        `### ${cleanTitle}`,
        `- URL: ${base}/articles/${a.slug}`,
        `- Summary: ${summary}...`,
        ""
      );
    }

    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.send(lines.join("\n"));
  } catch (err) {
    req.log.error(err);
    res.status(500).send("Error generating llms-full.txt");
  }
});

export default router;
