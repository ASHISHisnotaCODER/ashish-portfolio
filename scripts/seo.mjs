import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { build } from "vite";

// Render the production page once at build time. No server is needed at runtime.
await build({
  configFile: false,
  publicDir: false,
  esbuild: { jsx: "automatic" },
  build: {
    ssr: "src/App.tsx",
    outDir: "node_modules/.vite/portfolio-ssr",
    rollupOptions: { output: { entryFileNames: "app.mjs" } },
  },
});
const { default: App } = await import("../node_modules/.vite/portfolio-ssr/app.mjs");
const markup = renderToString(createElement(App));
const font = readdirSync("dist/assets").find((file) =>
  /^inter-latin-wght-normal-.*\.woff2$/.test(file),
);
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
    .replace('<div id="root"></div>', () => `<div id="root">${markup}</div>`)
    .replace("</head>", font
      ? `<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/${font}"></head>`
      : "</head>")
    .replace('content="/og.png"', `content="${url}/og.png"`)
    .replace(
      "</head>",
      `<link rel="canonical" href="${url}/"><meta property="og:url" content="${url}/"></head>`,
    ),
);
