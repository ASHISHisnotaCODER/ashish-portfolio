import { createServer } from "vite";
import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
const server = await createServer({
  optimizeDeps: {
    include: ["three/examples/jsm/geometries/RoundedBoxGeometry.js"],
  },
  server: { hmr: false, host: "127.0.0.1", port: 5188 },
});
await server.listen();
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  await page.goto(server.resolvedUrls.local[0]);
  const images = await page.evaluate(async (only) => {
    const { views, renderer } = await import("/src/miniatures/render.ts");
    const r = renderer(true),
      images = {};
    r.resize(640);
    for (const id of Object.keys(views).filter(
      (key) => !only || key === only,
    )) {
      r.draw(id);
      images[id] = r.canvas.toDataURL("image/webp", 0.93).split(",")[1];
    }
    r.dispose();
    return images;
  }, process.argv[2]);
  await mkdir("public/miniatures", { recursive: true });
  for (const [id, data] of Object.entries(images))
    await writeFile(
      "public/miniatures/" + id + ".webp",
      Buffer.from(data, "base64"),
    );
} finally {
  await browser.close();
  await server.close();
}
