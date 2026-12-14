import { readFileSync, writeFileSync } from "node:fs";
const host =
  process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const url = new URL(
  process.env.SITE_URL || (host ? "https://" + host : "http://127.0.0.1:4180"),
).origin;
writeFileSync(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url}/</loc></url></urlset>`,
);
writeFileSync(
  "dist/robots.txt",
  `User-agent: *\nAllow: /\nSitemap: ${url}/sitemap.xml\n`,
);
writeFileSync(
  "dist/index.html",
  readFileSync("dist/index.html", "utf8")
    .replace('content="/og.png"', `content="${url}/og.png"`)
    .replace(
      "</head>",
      `<link rel="canonical" href="${url}/"><meta property="og:url" content="${url}/"></head>`,
    ),
);
