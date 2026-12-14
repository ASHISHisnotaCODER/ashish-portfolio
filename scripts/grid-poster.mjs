import { createServer } from "vite";
import { chromium } from "playwright";
import { writeFile } from "node:fs/promises";
const server = await createServer({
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
  const data = await page.evaluate(async () => {
    const { assembly, lighting } = await import("/src/about/stations.ts");
    const { WebGLRenderer, Scene, OrthographicCamera } =
      await import("/node_modules/.vite/deps/three.js");
    const gl = new WebGLRenderer({
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    const scene = new Scene(),
      camera = new OrthographicCamera(-450, 450, 300, -300, 0.1, 2500);
    camera.position.z = 1000;
    scene.add(assembly(), lighting());
    gl.setSize(1800, 1200);
    gl.render(scene, camera);
    return gl.domElement.toDataURL("image/webp", 0.94).split(",")[1];
  });
  await writeFile("public/network.webp", Buffer.from(data, "base64"));
} finally {
  await browser.close();
  await server.close();
}
