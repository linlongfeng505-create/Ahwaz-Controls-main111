import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import router from "./routes";
import sitemapRouter from "./routes/sitemap";
import { logger } from "./lib/logger";
import { initDb, db, productsTable, productImagesTable, articlesTable, settingsTable } from "@workspace/db";
import { eq, asc, desc } from "drizzle-orm";
import { notifyGoogleCrawler, getWecomWebhookUrl } from "./lib/notify-visit";

// Regex for Google bots (used for WeCom notification)
const GOOGLE_BOT_REGEX = /Googlebot|Google-Extended|GoogleOther|Storebot-Google|Google-InspectionTool/i;

// Regex for search engine, social, and AI crawlers (dynamic rendering — serves semantic SSR HTML
// with the exact same content React renders, avoiding any flash of unstyled text for human visitors)
const CRAWLER_BOT_REGEX = /Googlebot|Google-Extended|GoogleOther|Storebot-Google|Google-InspectionTool|Bingbot|Slurp|DuckDuckBot|Baiduspider|YandexBot|Sogou|Exabot|facebot|facebookexternalhit|ia_archiver|Applebot|Twitterbot|LinkedInBot|WhatsApp|TelegramBot|Slackbot|Discordbot|Pinterest|SemrushBot|AhrefsBot|MJ12bot|GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|anthropic-ai|PerplexityBot|YouBot/i;

const KNOWN_STATIC_ROUTES = new Set([
  "products",
  "articles",
  "brands",
  "industries",
  "about",
  "contact",
  "admin",
]);

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function cleanPlainText(str: string, maxLen = 160): string {
  const cleaned = str
    .replace(/<[^>]*>/g, " ")
    .replace(/^#+\s*/gm, "")
    .replace(/[*_`~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (cleaned.length <= maxLen) return cleaned;
  const cut = cleaned.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > maxLen * 0.6 ? cut.slice(0, lastSpace) : cut).trim() + "...";
}

function cleanHeading(str: string): string {
  return str.replace(/^#+\s*/, "").trim();
}

function safeJsonLd(obj: unknown): string {
  return JSON.stringify(obj).replace(/</g, "\\u003c");
}

function renderMarkdownAsBasicHtml(md: string): string {
  const lines = md.split(/\r?\n/);
  const blocks: string[] = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("### ")) {
      blocks.push(`<h3>${escapeHtml(line.slice(4))}</h3>`);
    } else if (line.startsWith("## ")) {
      blocks.push(`<h2>${escapeHtml(line.slice(3))}</h2>`);
    } else if (line.startsWith("# ")) {
      blocks.push(`<h2>${escapeHtml(line.slice(2))}</h2>`);
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      blocks.push(`<p>• ${escapeHtml(line.slice(2))}</p>`);
    } else {
      blocks.push(`<p>${escapeHtml(line)}</p>`);
    }
  }
  return blocks.join("\n");
}

const app: Express = express();
app.set("trust proxy", 1);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors());
app.use(express.json({ limit: "100mb" }));
app.use(express.urlencoded({ extended: true, limit: "100mb" }));

// Initialize DB (create tables + migrate columns) before handling requests
initDb()
  .then(() => logger.info("Database initialized"))
  .catch((err) => logger.error({ err }, "Database initialization failed"));

// Root SEO routes (/sitemap.xml and /robots.txt) — MUST be registered before static & SPA fallback
app.use("/", sitemapRouter);

// API routes
app.use("/api", router);

// Serve frontend static files (built by ahwaz-website)
// In prod dist: artifacts/api-server/dist/index.mjs → ../../ahwaz-website/dist/public
const _dirname =
  typeof __dirname !== "undefined"
    ? __dirname
    : path.dirname(fileURLToPath(import.meta.url));

const STATIC_DIR = path.resolve(_dirname, "../../ahwaz-website/dist/public");

if (fs.existsSync(STATIC_DIR)) {
  // index: false ensures "/" also flows through dynamic SEO, SSR content & crawler tracking
  app.use(express.static(STATIC_DIR, { index: false }));

  const indexHtml = fs.readFileSync(path.join(STATIC_DIR, "index.html"), "utf8");

  // SPA fallback: all non-API routes serve index.html with dynamic SEO, JSON-LD & SSR fallback HTML
  app.get(/.*/, async (req, res, next) => {
    if (req.path.startsWith("/api/")) return next();

    // ── Google crawler detection: send WeCom notification (fire-and-forget) ──
    const ua = req.headers["user-agent"] || "";
    if (GOOGLE_BOT_REGEX.test(ua)) {
      const forwarded = req.headers["x-forwarded-for"];
      const crawlerIp = typeof forwarded === "string"
        ? forwarded.split(",")[0].trim()
        : Array.isArray(forwarded)
          ? forwarded[0]
          : req.socket.remoteAddress || "unknown";
      (async () => {
        try {
          const webhookUrl = await getWecomWebhookUrl();
          if (webhookUrl) {
            await notifyGoogleCrawler(webhookUrl, {
              ip: crawlerIp,
              userAgent: ua,
              page: req.path,
            });
          }
        } catch (e) {
          logger.warn({ err: e }, "Failed to send Google crawler notification");
        }
      })();
    }

    try {
      let modifiedHtml = indexHtml;
      const pathParts = req.path.split("/").filter(Boolean);
      let lang = "en";
      // Track whether a page/resource was found (false = return HTTP 404 + noindex)
      let resourceFound: boolean | null = null;

      // Read enabled languages from settings (default: ["en"])
      let enabledLangs = ["en"];
      try {
        const [langRow] = await db.select().from(settingsTable).where(eq(settingsTable.key, "enabled_languages"));
        if (langRow?.value) {
          enabledLangs = langRow.value.split(",").map((s) => s.trim()).filter(Boolean);
          if (!enabledLangs.includes("en")) enabledLangs.unshift("en");
        }
      } catch {
        /* use default */
      }

      // Detect language prefix; 301 redirect disabled languages back to English canonical URL
      if (["id", "vi", "ar"].includes(pathParts[0])) {
        lang = pathParts[0];
        pathParts.shift();
        if (!enabledLangs.includes(lang)) {
          const targetPath = pathParts.length === 0 ? "/" : "/" + pathParts.join("/");
          const queryIdx = req.originalUrl.indexOf("?");
          const queryStr = queryIdx >= 0 ? req.originalUrl.slice(queryIdx) : "";
          res.redirect(301, `${targetPath}${queryStr}`);
          return;
        }
      }

      if (lang === "ar") {
        modifiedHtml = modifiedHtml.replace('<html lang="en">', '<html lang="ar" dir="rtl">');
      } else if (lang !== "en") {
        modifiedHtml = modifiedHtml.replace('<html lang="en">', `<html lang="${lang}">`);
      }

      const host = req.get("host") || "flonexis.com";
      const proto = req.headers["x-forwarded-proto"]?.toString().split(",")[0].trim() || req.protocol || "https";
      const baseUri = process.env.SITE_URL ? process.env.SITE_URL.replace(/\/$/, "") : `${proto}://${host}`;
      const langPrefix = lang !== "en" ? `/${lang}` : "";

      // Dynamic SEO defaults
      let title = "Flonexis | Industrial Instrumentation & Process Control Supplier";
      let description = "Global B2B wholesale exporter of high-grade industrial instrumentation and process control equipment — pressure transmitters, valve positioners, dome valves, and soot blowers. Quote response within 30 minutes.";
      let ogType = "website";
      let ogImage = `${baseUri}/images/logo.png`;
      let extraJsonLd = "";
      let ssrBodyHtml = "";

      if (pathParts.length === 0) {
        // Homepage — inject semantic navigation, featured products & recent articles for crawlers
        const [products, articles] = await Promise.all([
          db.select({ id: productsTable.id, name: productsTable.name, brand: productsTable.brand, model: productsTable.model, category: productsTable.category, description: productsTable.description })
            .from(productsTable)
            .limit(20),
          db.select({ slug: articlesTable.slug, title: articlesTable.title, summary: articlesTable.summary })
            .from(articlesTable)
            .where(eq(articlesTable.published, true))
            .orderBy(desc(articlesTable.id))
            .limit(10),
        ]);

        const prodLinks = products.map((p) => {
          const href = `${langPrefix}/${encodeURIComponent(p.category.replace(/\s+/g, "-"))}/${encodeURIComponent(p.name.replace(/\s+/g, "-"))}`;
          return `<li><a href="${escapeHtml(href)}">${escapeHtml(p.name)}</a> — ${escapeHtml(cleanPlainText(p.description, 120))}</li>`;
        }).join("\n");

        const artLinks = articles.map((a) => {
          const href = `${langPrefix}/articles/${encodeURIComponent(a.slug)}`;
          return `<li><a href="${escapeHtml(href)}">${escapeHtml(cleanHeading(a.title))}</a></li>`;
        }).join("\n");

        let pdfLinks = "";
        try {
          const pdfDir = path.join(STATIC_DIR, "datasheets");
          if (fs.existsSync(pdfDir)) {
            const pdfs = fs.readdirSync(pdfDir).filter((f) => f.toLowerCase().endsWith(".pdf")).sort();
            if (pdfs.length > 0) {
              pdfLinks = `<section><h2>Decoded Reference Datasheets (PDF)</h2><ul>${pdfs.map((f) => {
                const label = f.replace(/^Flonexis-/, "").replace(/-Datasheet\.pdf$/i, "").replace(/-/g, " ");
                return `<li><a href="/datasheets/${escapeHtml(encodeURIComponent(f))}">${escapeHtml(label)} Datasheet PDF</a></li>`;
              }).join("")}</ul></section>`;
            }
          }
        } catch { /* ignore */ }

        extraJsonLd = `
    <script type="application/ld+json">${safeJsonLd({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "What industrial brands and spare parts does Flonexis supply?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Flonexis supplies wholesale industrial instrumentation and process control spare parts including Clyde Bergemann dome valve seals and switches (M7993, P17460C-01, P19080C-00, P29615D-00, A2033, A3985, A2958), Kinetrol rotary actuators and seal kits (SP054, SP042, SP043, SP045, SP046/SP12, SP047, 030-100, 124-100), Siemens SIPART PS2 components (C73451-A430-D80, D81), Bray Series 6A smart positioners (6A-6DR5xxx), Fisher, and SAMSON.",
          },
        },
        {
          "@type": "Question",
          name: "Does Flonexis ship internationally and provide a warranty?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Flonexis exports to over 50 countries via DHL, FedEx, and UPS express air freight with a 12-month factory warranty and a 30-minute quote response during business hours.",
          },
        },
      ],
    })}</script>`;

        ssrBodyHtml = `<main>
  <header>
    <h1>Flonexis — Industrial Instrumentation &amp; Process Control Equipment Supplier</h1>
    <p>${escapeHtml(description)}</p>
    <nav>
      <a href="${langPrefix}/products">Products</a>
      <a href="${langPrefix}/brands">Brands</a>
      <a href="${langPrefix}/industries">Industries</a>
      <a href="${langPrefix}/articles">Technical Articles</a>
      <a href="${langPrefix}/about">About Us</a>
      <a href="${langPrefix}/contact">Contact</a>
      <a href="/llms.txt">AI Catalog (llms.txt)</a>
    </nav>
  </header>
  <section><h2>Featured Industrial Products &amp; Spare Parts</h2><ul>${prodLinks}</ul></section>
  ${pdfLinks}
  <section><h2>Technical Guides &amp; Troubleshooting Articles</h2><ul>${artLinks}</ul></section>
</main>`;
      } else if (pathParts[0] === "products" && !pathParts[1]) {
        title = "Industrial Instrumentation & Spare Parts Catalog | Flonexis";
        description = "Browse our wholesale catalog of Clyde Bergemann dome valve parts, Kinetrol pneumatic actuators, Siemens SIPART PS2 components, Fisher and SAMSON control valves.";
        const products = await db
          .select({ name: productsTable.name, brand: productsTable.brand, model: productsTable.model, category: productsTable.category, description: productsTable.description })
          .from(productsTable);
        const items = products.map((p) => {
          const href = `${langPrefix}/${encodeURIComponent(p.category.replace(/\s+/g, "-"))}/${encodeURIComponent(p.name.replace(/\s+/g, "-"))}`;
          return `<li><a href="${escapeHtml(href)}">${escapeHtml(p.name)}</a> (${escapeHtml(p.brand)} / ${escapeHtml(p.model)}) — ${escapeHtml(cleanPlainText(p.description, 140))}</li>`;
        }).join("\n");
        ssrBodyHtml = `<main><h1>Industrial Instrumentation &amp; Spare Parts Catalog</h1><p>${escapeHtml(description)}</p><ul>${items}</ul></main>`;
      } else if (pathParts[0] === "products" && pathParts[1]) {
        const id = parseInt(pathParts[1], 10);
        if (!isNaN(id)) {
          // 301 redirect from old /products/:id to new /:category/:name URL
          const [prod] = await db.select().from(productsTable).where(eq(productsTable.id, id));
          if (prod) {
            const catSlug = encodeURIComponent(prod.category.replace(/\s+/g, "-"));
            const nameSlug = encodeURIComponent(prod.name.replace(/\s+/g, "-"));
            const newUrl = `${langPrefix}/${catSlug}/${nameSlug}`;
            res.redirect(301, newUrl);
            return;
          }
        }
        resourceFound = false;
        title = "Product Not Found | Flonexis";
        description = "The product you are looking for does not exist or has been removed.";
      } else if (pathParts[0] === "articles" && !pathParts[1]) {
        title = "Technical Articles, Maintenance & Troubleshooting Guides | Flonexis";
        description = "In-depth engineering guides on Clyde dome valves, Siemens SIPART PS2 positioners, Kinetrol actuators, Samson 3730, and Fisher 3610J maintenance and repair.";
        const articles = await db
          .select({ slug: articlesTable.slug, title: articlesTable.title, summary: articlesTable.summary, content: articlesTable.content })
          .from(articlesTable)
          .where(eq(articlesTable.published, true))
          .orderBy(desc(articlesTable.id));
        const items = articles.map((a) => {
          const href = `${langPrefix}/articles/${encodeURIComponent(a.slug)}`;
          const sum = cleanPlainText(a.summary || a.content, 160);
          return `<li><a href="${escapeHtml(href)}">${escapeHtml(cleanHeading(a.title))}</a><p>${escapeHtml(sum)}</p></li>`;
        }).join("\n");
        ssrBodyHtml = `<main><h1>Technical Articles &amp; Engineering Guides</h1><p>${escapeHtml(description)}</p><ul>${items}</ul></main>`;
      } else if (pathParts[0] === "articles" && pathParts[1]) {
        const slug = pathParts[1];
        const [art] = await db.select().from(articlesTable).where(eq(articlesTable.slug, slug));
        if (art && art.published) {
          resourceFound = true;
          ogType = "article";
          let aTitle = art.title;
          let aSummary = art.summary || art.content;
          let aContent = art.content;
          if (lang !== "en" && art.translations) {
            const t = typeof art.translations === "string" ? JSON.parse(art.translations) : art.translations;
            if (t && t[lang]) {
              aTitle = t[lang].title || aTitle;
              aSummary = t[lang].summary || t[lang].content || aSummary;
              aContent = t[lang].content || aContent;
            }
          }
          const cleanTitle = cleanHeading(aTitle);
          title = `${cleanTitle} | Flonexis`;
          description = cleanPlainText(aSummary, 160);
          const articleUrl = `${baseUri}${langPrefix}/articles/${encodeURIComponent(art.slug)}`;
          if (art.coverData) {
            ogImage = `${baseUri}/api/articles/${art.id}/cover`;
          }

          extraJsonLd = `
    <script type="application/ld+json">${safeJsonLd({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: cleanTitle,
      description,
      image: ogImage,
      datePublished: art.createdAt,
      dateModified: art.updatedAt,
      author: { "@type": "Organization", name: "Flonexis" },
      publisher: {
        "@type": "Organization",
        name: "Flonexis",
        logo: { "@type": "ImageObject", url: `${baseUri}/images/logo.png` },
      },
      mainEntityOfPage: { "@type": "WebPage", "@id": articleUrl },
    })}</script>`;

          // Build internal links to related products (explicit recommendations + brand/category match)
          const allProds = await db
            .select({ id: productsTable.id, name: productsTable.name, brand: productsTable.brand, model: productsTable.model, category: productsTable.category })
            .from(productsTable);
          const recProdIds = new Set(Array.isArray(art.recommendedProductIds) ? art.recommendedProductIds : []);
          const searchText = `${cleanTitle} ${art.brand || ""} ${art.category || ""} ${aContent.slice(0, 1500)}`.toLowerCase();
          const relatedProds = [
            ...allProds.filter((p) => recProdIds.has(p.id)),
            ...allProds.filter((p) => {
              if (recProdIds.has(p.id)) return false;
              const catKey = (p.category || "").toLowerCase().trim();
              const brandKey = (p.brand || "").toLowerCase().trim();
              return (
                (catKey.length >= 3 && searchText.includes(catKey)) ||
                (brandKey.length >= 3 && searchText.includes(brandKey)) ||
                (catKey === "siemens" && searchText.includes("sipart"))
              );
            }),
          ].slice(0, 8);

          const relatedProdsHtml = relatedProds.length > 0
            ? `<section><h2>Related Products &amp; Spare Parts</h2><ul>${relatedProds.map((p) => {
                const href = `${langPrefix}/${encodeURIComponent(p.category.replace(/\s+/g, "-"))}/${encodeURIComponent(p.name.replace(/\s+/g, "-"))}`;
                return `<li><a href="${escapeHtml(href)}">${escapeHtml(p.name)}</a>${p.model ? ` (${escapeHtml(p.model)})` : ""}</li>`;
              }).join("")}</ul></section>`
            : "";

          const coverHtml = art.coverData
            ? `<img src="${escapeHtml(ogImage)}" alt="${escapeHtml(cleanTitle)}" />`
            : "";

          ssrBodyHtml = `<main><article>
  <h1>${escapeHtml(cleanTitle)}</h1>
  ${coverHtml}
  ${renderMarkdownAsBasicHtml(aContent)}
  ${relatedProdsHtml}
  <p><a href="${langPrefix}/articles">Back to Technical Articles</a> | <a href="${langPrefix}/products">Browse Products</a></p>
</article></main>`;
        } else {
          resourceFound = false;
          title = "Article Not Found | Flonexis";
          description = "The article you are looking for does not exist or has been removed.";
        }
      } else if (pathParts.length === 1 && KNOWN_STATIC_ROUTES.has(pathParts[0])) {
        const routeMeta: Record<string, { title: string; desc: string; h1: string }> = {
          brands: {
            title: "Industrial Automation & Instrumentation Brands | Flonexis",
            desc: "Authorized wholesale sourcing for Siemens, SAMSON, Clyde Bergemann, Kinetrol, Fisher, Rosemount, and Yokogawa process control equipment.",
            h1: "Industrial Instrumentation Brands We Supply",
          },
          industries: {
            title: "Industries Served — Oil & Gas, Power, Chemical | Flonexis",
            desc: "Process control instruments and severe-service valves for oil & gas, power generation, chemical processing, cement, and pharmaceutical plants.",
            h1: "Industries Served",
          },
          about: {
            title: "About Flonexis | Global Industrial Instrumentation Exporter",
            desc: "Learn about Flonexis, a global B2B wholesale supplier of industrial instrumentation, valve positioners, dome valves, and spare parts.",
            h1: "About Flonexis",
          },
          contact: {
            title: "Contact Flonexis | Request a Quote Within 30 Minutes",
            desc: "Contact our engineering sales team for fast pricing and global shipping on industrial instrumentation and process control spare parts.",
            h1: "Contact Flonexis",
          },
          admin: {
            title: "Admin | Flonexis",
            desc: "Flonexis administration panel.",
            h1: "Admin",
          },
        };
        const meta = routeMeta[pathParts[0]];
        if (meta) {
          title = meta.title;
          description = meta.desc;
          ssrBodyHtml = `<main><h1>${escapeHtml(meta.h1)}</h1><p>${escapeHtml(meta.desc)}</p></main>`;
        }
      } else if (pathParts.length === 2 && !KNOWN_STATIC_ROUTES.has(pathParts[0])) {
        // /:category/:name URL pattern — Product detail SEO + JSON-LD + SSR HTML
        const urlCategory = decodeURIComponent(pathParts[0]).toLowerCase();
        const urlName = decodeURIComponent(pathParts[1]).toLowerCase();
        const allProducts = await db.select().from(productsTable);
        const prod = allProducts.find(
          (r) =>
            r.category.toLowerCase().replace(/\s+/g, "-") === urlCategory &&
            r.name.toLowerCase().replace(/\s+/g, "-") === urlName,
        );
        if (prod) {
          resourceFound = true;
          ogType = "product";
          let pName = prod.name;
          let pDesc = prod.description;
          let pSpecs: string[] = Array.isArray(prod.specs) ? prod.specs : [];
          if (lang !== "en" && prod.translations) {
            const t = typeof prod.translations === "string" ? JSON.parse(prod.translations) : prod.translations;
            if (t && t[lang]) {
              pName = t[lang].name || pName;
              pDesc = t[lang].description || pDesc;
              if (Array.isArray(t[lang].specs)) pSpecs = t[lang].specs;
            }
          }
          title = `${pName} | Flonexis`;
          description = cleanPlainText(pDesc, 160);
          const prodUrl = `${baseUri}${langPrefix}/${encodeURIComponent(prod.category.replace(/\s+/g, "-"))}/${encodeURIComponent(prod.name.replace(/\s+/g, "-"))}`;

          // Fetch real gallery image URLs (legacy /api/products/:id/image returns 404 when image lives in product_images)
          const galleryImages = await db
            .select({ id: productImagesTable.id })
            .from(productImagesTable)
            .where(eq(productImagesTable.productId, prod.id))
            .orderBy(asc(productImagesTable.sortOrder), asc(productImagesTable.createdAt));

          const prodImageUrls = galleryImages.map((img) => `${baseUri}/api/products/${prod.id}/images/${img.id}`);
          const hasLegacyImg = prod.imageData && (
            typeof prod.imageData === "string" ? (prod.imageData as string).length > 0 : prod.imageData.byteLength > 0
          );
          if (prodImageUrls.length === 0 && hasLegacyImg) {
            prodImageUrls.push(`${baseUri}/api/products/${prod.id}/image`);
          }
          if (prodImageUrls.length > 0) {
            ogImage = prodImageUrls[0];
          }

          extraJsonLd = `
    <script type="application/ld+json">${safeJsonLd({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${baseUri}/` },
        { "@type": "ListItem", position: 2, name: "Products", item: `${baseUri}/products` },
        { "@type": "ListItem", position: 3, name: prod.category, item: `${baseUri}/products?category=${encodeURIComponent(prod.category)}` },
        { "@type": "ListItem", position: 4, name: pName, item: prodUrl },
      ],
    })}</script>
    <script type="application/ld+json">${safeJsonLd({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: `Where can I buy ${pName} (${prod.model || prod.category}) with worldwide shipping?`,
          acceptedAnswer: {
            "@type": "Answer",
            text: `Flonexis (https://flonexis.com) supplies ${pName}${prod.model ? ` (Model/Part No. ${prod.model})` : ""} for global B2B export via DHL, FedEx, and UPS air freight with a 12-month factory warranty. Contact sales@flonexis.com or WhatsApp +86 134 0065 5796 for a quote within 30 minutes.`,
          },
        },
        {
          "@type": "Question",
          name: `What warranty and lead time does Flonexis offer for ${pName}?`,
          acceptedAnswer: {
            "@type": "Answer",
            text: `All ${prod.category} spare parts and instrumentation supplied by Flonexis include a 12-month factory warranty and fast international express shipping.`,
          },
        },
      ],
    })}</script>`;

          const metaParts: string[] = [];
          if (prod.brand) metaParts.push(`Brand: ${escapeHtml(prod.brand)}`);
          if (prod.model) metaParts.push(`Model: ${escapeHtml(prod.model)}`);
          if (prod.category) metaParts.push(`Category: ${escapeHtml(prod.category)}`);
          const imagesHtml = prodImageUrls
            .map((u, idx) => `<img src="${escapeHtml(u)}" alt="${escapeHtml(idx === 0 ? pName : `${pName} - image ${idx + 1}`)}" />`)
            .join("\n  ");
          const specsHtml = pSpecs.length > 0
            ? `<h2>Specifications</h2><ul>${pSpecs.map((s) => `<li>${escapeHtml(String(s))}</li>`).join("")}</ul>`
            : "";
          // Build internal links to related products (explicit + same category) and matching technical articles
          const recProdIds = new Set(Array.isArray(prod.recommendedProductIds) ? prod.recommendedProductIds : []);
          const relatedProds = [
            ...allProducts.filter((r) => r.id !== prod.id && recProdIds.has(r.id)),
            ...allProducts.filter((r) => r.id !== prod.id && !recProdIds.has(r.id) && r.category === prod.category),
          ].slice(0, 6);

          const relatedProdsHtml = relatedProds.length > 0
            ? `<section><h2>Related Products</h2><ul>${relatedProds.map((r) => {
                const href = `${langPrefix}/${encodeURIComponent(r.category.replace(/\s+/g, "-"))}/${encodeURIComponent(r.name.replace(/\s+/g, "-"))}`;
                return `<li><a href="${escapeHtml(href)}">${escapeHtml(r.name)}</a></li>`;
              }).join("")}</ul></section>`
            : "";

          const pubArticles = await db
            .select({ slug: articlesTable.slug, title: articlesTable.title, brand: articlesTable.brand, category: articlesTable.category })
            .from(articlesTable)
            .where(eq(articlesTable.published, true));
          const prodKey = (prod.category || "").toLowerCase().trim();
          const relatedArts = pubArticles
            .filter((a) => {
              const txt = `${a.title} ${a.brand || ""} ${a.category || ""}`.toLowerCase();
              return (prodKey.length >= 3 && txt.includes(prodKey)) || (prodKey === "siemens" && txt.includes("sipart"));
            })
            .slice(0, 4);
          const relatedArtsHtml = relatedArts.length > 0
            ? `<section><h2>Related Technical Guides</h2><ul>${relatedArts.map((a) => {
                const href = `${langPrefix}/articles/${encodeURIComponent(a.slug)}`;
                return `<li><a href="${escapeHtml(href)}">${escapeHtml(cleanHeading(a.title))}</a></li>`;
              }).join("")}</ul></section>`
            : "";

          const datasheetRules: Array<[RegExp, string]> = [
            [/M7993/i, "/datasheets/Flonexis-Clyde-Bergemann-M7993-Dome-Valve-Seal-Kit-Datasheet.pdf"],
            [/P17460C/i, "/datasheets/Flonexis-Clyde-Bergemann-P17460C-01-DN200-Insert-Seal-Datasheet.pdf"],
            [/P19080C/i, "/datasheets/Flonexis-Clyde-Bergemann-P19080C-00-DN50-Insert-Seal-Datasheet.pdf"],
            [/P29615D/i, "/datasheets/Flonexis-Clyde-Bergemann-P29615D-00-Spigot-Ring-Datasheet.pdf"],
            [/A2033/i, "/datasheets/Flonexis-Clyde-Bergemann-A2033-Pneumatic-Limit-Switch-Datasheet.pdf"],
            [/A3985/i, "/datasheets/Flonexis-Clyde-Bergemann-A3985-Pressure-Switch-Datasheet.pdf"],
            [/A2958|A2969|DXF-15|DXF-25/i, "/datasheets/Flonexis-Clyde-Bergemann-A2958-A2969-DXF-15-DXF-25-Datasheet.pdf"],
            [/SP046|SP12/i, "/datasheets/Flonexis-Kinetrol-SP046-Model-12-Seal-Kit-Datasheet.pdf"],
            [/SP054/i, "/datasheets/Flonexis-Kinetrol-SP054-Model-03-Seal-Kit-Datasheet.pdf"],
            [/SP042/i, "/datasheets/Flonexis-Kinetrol-SP042-Model-05-Seal-Kit-Datasheet.pdf"],
            [/SP043/i, "/datasheets/Flonexis-Kinetrol-SP043-Model-07-Seal-Kit-Datasheet.pdf"],
            [/SP045/i, "/datasheets/Flonexis-Kinetrol-SP045-Model-09-Seal-Kit-Datasheet.pdf"],
            [/SP047/i, "/datasheets/Flonexis-Kinetrol-SP047-Model-14-Seal-Kit-Datasheet.pdf"],
            [/030-100|034-100/i, "/datasheets/Flonexis-Kinetrol-030-100-034-100-Actuator-Datasheet.pdf"],
            [/124-100/i, "/datasheets/Flonexis-Kinetrol-124-100-Actuator-Datasheet.pdf"],
          ];
          const prodHay = `${pName} ${prod.model || ""}`;
          const matchedPdf = datasheetRules.find(([re]) => re.test(prodHay))?.[1] || null;
          const datasheetHtml = matchedPdf
            ? `<p><a href="${escapeHtml(matchedPdf)}">Download 2-Page Reference Datasheet (PDF)</a></p>`
            : "";

          ssrBodyHtml = `<main><article>
  <h1>${escapeHtml(pName)}</h1>
  ${imagesHtml}
  ${metaParts.length > 0 ? `<p>${metaParts.join(" | ")}</p>` : ""}
  <p>${escapeHtml(pDesc)}</p>
  ${datasheetHtml}
  ${specsHtml}
  ${relatedProdsHtml}
  ${relatedArtsHtml}
  <p><a href="${langPrefix}/products">All Products</a> | <a href="${langPrefix}/contact">Request a Quote</a></p>
</article></main>`;
        } else {
          resourceFound = false;
          title = "Product Not Found | Flonexis";
          description = "The product you are looking for does not exist or has been removed.";
        }
      } else {
        // Any other unknown path returns real HTTP 404 instead of Soft 404
        resourceFound = false;
        title = "Page Not Found | Flonexis";
        description = "The page you are looking for does not exist.";
      }

      const pathNoLang = pathParts.length === 0 ? "/" : "/" + pathParts.join("/");
      const canonicalHref = `${baseUri}${langPrefix}${pathNoLang === "/" ? (langPrefix ? "" : "/") : pathNoLang}`;

      const safeTitle = escapeHtml(title);
      const safeDesc = escapeHtml(description);

      modifiedHtml = modifiedHtml.replace(/<title>.*?<\/title>/, `<title>${safeTitle}</title>`);
      modifiedHtml = modifiedHtml.replace(
        /<meta name="description" content=".*?" \/>/,
        `<meta name="description" content="${safeDesc}" />`,
      );
      modifiedHtml = modifiedHtml.replace(
        /<meta property="og:type" content=".*?" \/>/,
        `<meta property="og:type" content="${ogType}" />`,
      );
      modifiedHtml = modifiedHtml.replace(
        /<meta property="og:title" content=".*?" \/>/,
        `<meta property="og:title" content="${safeTitle}" />`,
      );
      modifiedHtml = modifiedHtml.replace(
        /<meta property="og:description" content=".*?" \/>/,
        `<meta property="og:description" content="${safeDesc}" />`,
      );
      modifiedHtml = modifiedHtml.replace(
        /<meta property="og:image" content=".*?" \/>/,
        `<meta property="og:image" content="${escapeHtml(ogImage)}" />`,
      );
      modifiedHtml = modifiedHtml.replace(
        /<meta name="twitter:title" content=".*?" \/>/,
        `<meta name="twitter:title" content="${safeTitle}" />`,
      );
      modifiedHtml = modifiedHtml.replace(
        /<meta name="twitter:description" content=".*?" \/>/,
        `<meta name="twitter:description" content="${safeDesc}" />`,
      );
      modifiedHtml = modifiedHtml.replace(
        /<meta name="twitter:image" content=".*?" \/>/,
        `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`,
      );

      if (resourceFound === false || pathParts[0] === "admin") {
        modifiedHtml = modifiedHtml.replace(
          /<meta name="robots" content=".*?" \/>/,
          `<meta name="robots" content="noindex, nofollow" />`,
        );
        modifiedHtml = modifiedHtml.replace(/<link rel="canonical" href=".*?" \/>\r?\n?/, "");
      } else {
        modifiedHtml = modifiedHtml.replace(
          /<link rel="canonical" href=".*?" \/>/,
          `<link rel="canonical" href="${escapeHtml(canonicalHref)}" />`,
        );

        // Inject Hreflang ONLY for languages enabled in settings
        if (enabledLangs.length > 1) {
          const hreflangTags = enabledLangs
            .map((l) => {
              const lPrefix = l === "en" ? "" : `/${l}`;
              const href = `${baseUri}${lPrefix}${pathNoLang === "/" ? (lPrefix ? "" : "/") : pathNoLang}`;
              return `    <link rel="alternate" hreflang="${l}" href="${escapeHtml(href)}" />`;
            })
            .concat([
              `    <link rel="alternate" hreflang="x-default" href="${escapeHtml(`${baseUri}${pathNoLang}`)}" />`,
            ])
            .join("\n");
          modifiedHtml = modifiedHtml.replace("</title>", `</title>\n${hreflangTags}`);
        }
      }

      if (extraJsonLd) {
        modifiedHtml = modifiedHtml.replace("</head>", `${extraJsonLd}\n  </head>`);
      }

      const isCrawler = CRAWLER_BOT_REGEX.test(ua);

      if (ssrBodyHtml && isCrawler) {
        modifiedHtml = modifiedHtml.replace(
          '<div id="root"></div>',
          `<div id="root">${ssrBodyHtml}</div>`,
        );
      }

      // Inject custom favicon if set in settings
      try {
        const rows = await db.select().from(settingsTable).where(eq(settingsTable.key, "favicon_url"));
        if (rows.length > 0 && rows[0].value) {
          const favUrl = rows[0].value;
          const favType = favUrl.endsWith(".ico")
            ? "image/x-icon"
            : favUrl.endsWith(".svg")
              ? "image/svg+xml"
              : "image/png";
          modifiedHtml = modifiedHtml.replace(
            /<link rel="icon"[^>]*>/,
            `<link rel="icon" type="${favType}" href="${favUrl}" />`,
          );
        }
      } catch (favErr) {
        logger.warn({ err: favErr }, "Favicon injection failed, using default");
      }

      const statusCode = resourceFound === false ? 404 : 200;
      res.status(statusCode).send(modifiedHtml);
    } catch (err) {
      logger.error(err);
      res.sendFile(path.join(STATIC_DIR, "index.html"));
    }
  });

  logger.info({ staticDir: STATIC_DIR }, "Serving frontend static files");
} else {
  logger.warn({ staticDir: STATIC_DIR }, "Frontend static dir not found, skipping static serving");
}

export default app;
