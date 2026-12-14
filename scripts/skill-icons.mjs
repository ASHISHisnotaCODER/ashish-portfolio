import { createServer } from "vite";
import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";

const server = await createServer({
  server: { hmr: false, host: "127.0.0.1", port: 5193 },
  optimizeDeps: {
    include: ["three", "three/examples/jsm/geometries/RoundedBoxGeometry.js"],
  },
});
await server.listen();
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  await page.goto(server.resolvedUrls.local[0]);
  const icons = await page.evaluate(async () => {
    const { categories } = await import("/src/data/academics.ts");
    const list = categories.flatMap((c) => c.skills);
    const T = await import("/node_modules/.vite/deps/three.js");
    const { RoundedBoxGeometry } =
      await import("/node_modules/.vite/deps/three_examples_jsm_geometries_RoundedBoxGeometry__js.js");
    const gl = new T.WebGLRenderer({
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    gl.setSize(216, 216);
    const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 50);
    camera.position.set(2.6, 2.2, 10);
    camera.lookAt(0, 0, 0);
    const results = {};
    for (const [, id, base] of list) {
      const scene = new T.Scene();
      const light = new T.DirectionalLight("#fff8ec", 2.1),
        rim = new T.DirectionalLight("#b6f8ff", 3.2);
      light.position.set(-5, 8, 5);
      rim.position.set(4, 4, -3);
      scene.add(light, rim, new T.HemisphereLight("#ffffff", "#abb7dc", 1.65));
      const white = "#f9fcff",
        dark = "#172035",
        yellow = "#ffdb43",
        aqua = "#50e8fa",
        green = "#92ff7c",
        red = "#ff6441";
      function put(g, c, x = 0, y = 0, z = 0.31, rz = 0) {
        // Colour ramps follow each solid, including its bevel.
        const colors = Array.isArray(c) ? c : [c, c];
        const position = g.attributes.position;
        g.computeBoundingBox();
        const { min, max } = g.boundingBox;
        const rgb = new Float32Array(position.count * 3);
        for (let i = 0; i < position.count; i++) {
          const v = (position.getY(i) - min.y) / (max.y - min.y || 1);
          const u = (position.getX(i) - min.x) / (max.x - min.x || 1);
          const t =
            Math.min(0.9999, 0.74 * v + 0.26 * (1 - u)) * (colors.length - 1);
          const j = Math.floor(t);
          new T.Color(colors[j])
            .lerp(new T.Color(colors[j + 1]), t - j)
            .toArray(rgb, i * 3);
        }
        g.setAttribute("color", new T.BufferAttribute(rgb, 3));
        const m = new T.Mesh(
          g,
          new T.MeshStandardMaterial({
            vertexColors: true,
            roughness: 0.38,
            metalness: 0.055,
          }),
        );
        m.position.set(x, y, z);
        m.rotation.z = rz;
        scene.add(m);
        return m;
      }
      function box(c, x, y, w, h, z = 0.31, r = 0.06, angle = 0, d = 0.14) {
        return put(new RoundedBoxGeometry(w, h, d, 3, r), c, x, y, z, angle);
      }
      function dot(c, x, y, r, z = 0.38) {
        put(new T.SphereGeometry(r, 24, 16), c, x, y, z);
      }
      function ring(c, x, y, r, t = 0.055, z = 0.36, arc = 6.283, rot = 0) {
        return put(new T.TorusGeometry(r, t, 12, 48, arc), c, x, y, z, rot);
      }
      function line(c, x1, y1, x2, y2, w = 0.1, z = 0.32) {
        box(
          c,
          (x1 + x2) / 2,
          (y1 + y2) / 2,
          Math.hypot(x2 - x1, y2 - y1) + w * 0.6,
          w,
          z,
          w * 0.45,
          Math.atan2(y2 - y1, x2 - x1),
        );
      }
      function path(c, pts, w = 0.1, z = 0.32) {
        for (let i = 1; i < pts.length; i++)
          line(c, ...pts[i - 1], ...pts[i], w, z);
      }

      function solid(c, points, z = 0.28, d = 0.19, b = 0.035) {
        const shape = new T.Shape();
        shape.moveTo(...points[0]);
        for (const p of points.slice(1)) {
          if (p.length === 2) shape.lineTo(...p);
          else if (p.length === 4) shape.quadraticCurveTo(...p);
          else shape.bezierCurveTo(...p);
        }
        shape.closePath();
        return put(
          new T.ExtrudeGeometry(shape, {
            depth: d,
            bevelThickness: b,
            bevelSize: b,
            bevelSegments: 5,
            curveSegments: 24,
          }),
          c,
          0,
          0,
          z,
        );
      }
      function stroke(c, pts, r = 0.085, z = 0.4) {
        const curve = new T.CatmullRomCurve3(
          pts.map(([x, y]) => new T.Vector3(x, y, z)),
        );
        put(new T.TubeGeometry(curve, 72, r, 16, false), c, 0, 0, 0);
        for (const [x, y] of [pts[0], pts.at(-1)])
          dot(Array.isArray(c) ? c[1] : c, x, y, r, z);
      }
      const blue = ["#2240bc", "#20c5ff"],
        purple = ["#6334df", "#e185ff"],
        orange = ["#f33e1d", "#ffbc34"],
        teal = ["#047789", "#51ffd7"];
      switch (id) {
        case "pcb":
          solid(
            [base, "#79d6ff"],
            [
              [-0.56, -0.64],
              [-0.56, 0.64],
              [-0.31, 0.64],
              [-0.31, 0.06],
              [0.25, 0.64],
              [0.54, 0.64],
              [0.02, 0.08],
              [0.58, -0.64],
              [0.25, -0.64],
              [-0.17, -0.11],
              [-0.31, -0.25],
              [-0.31, -0.64],
            ],
          );
          for (const y of [-0.42, 0, 0.4]) {
            line(aqua, -0.55, y, -0.82, y, 0.075);
            dot(white, -0.83, y, 0.084);
          }
          break;
        case "chip":
          box([base, "#52c497"], 0, 0, 1.03, 1.03, 0.3, 0.12, 0, 0.37);
          for (const a of [-1, 1])
            for (const i of [-0.33, 0, 0.33]) {
              box(white, a * 0.62, i, 0.34, 0.13);
              box(white, i, a * 0.62, 0.13, 0.34);
            }
          box(["#168289", "#9ffa69"], 0, 0, 0.65, 0.65, 0.52, 0.09, 0, 0.19);
          break;
        case "cad":
          solid(
            [base, "#ff6257"],
            [
              [-0.68, -0.58],
              [-0.07, 0.7],
              [0.13, 0.7],
              [0.66, -0.58],
              [0.34, -0.58],
              [0.03, 0.31],
              [-0.38, -0.58],
            ],
          );
          solid(
            ["#ee3457", "#ffa38f"],
            [
              [-0.39, -0.24],
              [0.23, -0.08],
              [0.32, -0.34],
              [-0.45, -0.34],
            ],
            0.51,
            0.1,
            0.018,
          );
          break;
        case "surface": {
          const g = new T.PlaneGeometry(1, 1, 64, 40);
          const p = g.attributes.position;
          for (let i = 0; i < p.count; i++) {
            const u = p.getX(i) + 0.5,
              v = p.getY(i) + 0.5;
            p.setXYZ(
              i,
              1.55 * (u - 0.5) + v * 0.19,
              0.13 -
                0.63 * v +
                1.16 * Math.exp(-((u - 0.68) ** 2) / 0.046) * (1 - v * 0.93) +
                0.29 * Math.sin(4.7 * u) * v,
              1.48 * (v - 0.5) + 0.19 * Math.cos(u * 5),
            );
          }
          g.computeVertexNormals();
          const surf = put(
            g,
            ["#075498", "#19cced", "#ff9421", "#ff4218", "#b91d0a"],
            0,
            -0.23,
            0.2,
          );
          surf.material.side = T.DoubleSide;
          break;
        }
        case "sim":
          for (const a of [-1, 1]) {
            path(
              "#ffc979",
              [
                [-0.55, 0],
                [0, 0],
                [0, a * 0.42],
                [0.51, a * 0.42],
              ],
              0.096,
            );
            box(
              a === 1 ? orange : blue,
              0.51,
              a * 0.42,
              0.49,
              0.45,
              0.44,
              0.106,
              0,
              0.35,
            );
          }
          box(
            ["#f37414", "#ffe264"],
            -0.51,
            0,
            0.55,
            0.57,
            0.43,
            0.11,
            0,
            0.33,
          );
          break;
        case "circuit":
          for (const a of [-1, 1]) {
            ring(aqua, 0.7 * a, 0, 0.116, 0.06);
            line(aqua, a * 0.61, 0, a * 0.42, 0, 0.1);
          }
          path(
            ["#ff8e20", "#ffdf53"],
            [
              [-0.45, 0],
              [-0.32, 0.29],
              [-0.13, -0.29],
              [0.08, 0.29],
              [0.28, -0.29],
              [0.46, 0],
            ],
            0.13,
          );
          break;
        case "blender":
          ring(orange, 0.14, -0.1, 0.49, 0.146);
          ring(white, 0.14, -0.1, 0.315, 0.067, 0.407);
          dot(blue, 0.14, -0.1, 0.26, 0.416);
          for (const [x, y] of [
            [-0.74, -0.33],
            [-0.68, 0.31],
            [-0.15, 0.71],
          ])
            line("#ff8920", x, y, 0.29, 0.34, 0.19, 0.31);
          break;
        case "pen":
          stroke(
            ["#8b39ff", "#0085ff", "#13f5cd"],
            [
              [0.39, 0.3],
              [0.51, 0.55],
              [0.28, 0.74],
              [-0.11, 0.62],
              [-0.5, 0.13],
              [-0.53, -0.39],
              [-0.27, -0.66],
              [0.13, -0.63],
              [0.52, -0.28],
            ],
            0.155,
          );
          break;
        case "palette":
          for (let i = 0; i < 5; i++)
            box(
              [orange, teal, blue, purple, ["#da1653", "#fe75e3"]][i],
              0.33 * Math.sin(i * 1.257),
              0.33 * Math.cos(i * 1.257),
              0.65,
              0.93,
              0.23 + i * 0.07,
              0.24,
              -i * 1.257,
              0.5,
            );
          break;
        case "python":
          for (const a of [1, -1]) {
            const m = solid(
              a === 1 ? blue : ["#ff9b12", "#ffe959"],
              [
                [-0.41, 0.41],
                [-0.41, 0.69, -0.17, 0.72],
                [0.17, 0.72],
                [0.42, 0.72, 0.42, 0.47],
                [0.42, 0.25],
                [0.42, 0.07, 0.22, 0.07],
                [-0.18, 0.07],
                [-0.47, 0.07, -0.47, -0.26],
                [-0.47, -0.38],
                [-0.56, -0.38],
                [-0.74, -0.38, -0.74, -0.13],
                [-0.74, 0.09],
                [-0.74, 0.28, -0.55, 0.28],
                [0.02, 0.28],
                [0.02, 0.41],
              ],
              0.19,
              0.28,
              0.04,
            );
            m.rotation.z = a === 1 ? 0 : Math.PI;
            dot(dark, -a * 0.205, a * 0.555, 0.059, 0.52);
          }
          break;
        case "js":
          solid(
            ["#ff9511", yellow],
            [
              [-0.74, -0.25],
              [-0.58, -0.25],
              [-0.52, -0.5, -0.32, -0.38],
              [-0.32, 0.59],
              [-0.1, 0.59],
              [-0.1, -0.31],
              [-0.1, -0.65, -0.45, -0.65],
              [-0.74, -0.65, -0.74, -0.25],
            ],
          );
          stroke(
            ["#ffac19", "#fff15c"],
            [
              [0.7, 0.4],
              [0.53, 0.54],
              [0.24, 0.48],
              [0.18, 0.24],
              [0.37, 0.05],
              [0.68, -0.1],
              [0.71, -0.37],
              [0.54, -0.54],
              [0.23, -0.48],
              [0.14, -0.37],
            ],
            0.122,
          );
          break;
        case "branch":
          solid(
            ["#9585cf", white],
            [
              [-0.69, 0.15],
              [-0.71, 0.45],
              [-0.63, 0.7],
              [-0.23, 0.49],
              [0.21, 0.49],
              [0.63, 0.7],
              [0.71, 0.46],
              [0.69, 0.12],
              [0.8, -0.56, 0, -0.56],
              [-0.8, -0.56, -0.69, 0.15],
            ],
            0.19,
            0.24,
          );
          box(dark, 0, -0.03, 1.13, 0.59, 0.48, 0.27, 0, 0.5);
          for (const a of [-1, 1]) dot(white, a * 0.25, -0.03, 0.088, 0.74);
          stroke(
            "#bbaafc",
            [
              [-0.05, -0.37],
              [-0.1, -0.62],
              [-0.45, -0.64],
              [-0.72, -0.48],
            ],
            0.1,
          );
          break;
        case "office":
          solid(
            ["#e72c24", "#ff9648"],
            [
              [-0.61, -0.39],
              [-0.61, 0.4],
              [0.12, 0.7],
              [0.12, 0.43],
              [-0.31, 0.31],
              [-0.31, -0.24],
            ],
          );
          solid(
            ["#a91b47", "#ff511e"],
            [
              [0.12, 0.7],
              [0.58, 0.53],
              [0.58, -0.54],
              [0.12, -0.71],
            ],
            0.32,
            0.24,
          );
          solid(
            ["#ed3a13", "#ffb42e"],
            [
              [-0.61, -0.44],
              [0.12, -0.44],
              [0.12, -0.71],
            ],
            0.32,
          );
          break;
        case "plot":
          for (let i = -1; i <= 1; i++)
            for (let j = -1; j <= 1; j++) {
              const c = [aqua, yellow, red][(i + j + 3) % 3],
                size = i === 0 && j === 0 ? 0.52 : 0.34;
              box(c, i * 0.52, j * 0.52, size, 0.106);
              box(c, i * 0.52, j * 0.52, 0.106, size);
            }
          break;
        case "orbit":
          ring(orange, 0, 0, 0.56, 0.105).scale.y = 0.77;
          dot("#c4cfef", 0.49, 0.54, 0.125);
          dot(white, -0.51, -0.47, 0.105);
          dot("#b9d1eb", -0.46, 0.44, 0.069);
          break;
        case "html":
        case "css":
          solid(
            id === "html" ? orange : blue,
            [
              [-0.63, 0.72],
              [0.63, 0.72],
              [0.51, -0.56],
              [0, -0.73],
              [-0.51, -0.56],
            ],
            0.15,
            0.21,
            0.05,
          );
          solid(
            white,
            id === "html"
              ? [
                  [-0.36, 0.47],
                  [0.37, 0.47],
                  [0.35, 0.29],
                  [-0.16, 0.29],
                  [-0.15, 0.12],
                  [0.33, 0.12],
                  [0.28, -0.36],
                  [0, -0.46],
                  [-0.29, -0.36],
                  [-0.31, -0.12],
                  [-0.14, -0.12],
                  [-0.13, -0.24],
                  [0, -0.29],
                  [0.12, -0.24],
                  [0.14, -0.04],
                  [-0.32, -0.04],
                ]
              : [
                  [-0.36, 0.47],
                  [0.37, 0.47],
                  [0.28, -0.36],
                  [0, -0.46],
                  [-0.29, -0.36],
                  [-0.31, -0.12],
                  [-0.14, -0.12],
                  [-0.13, -0.24],
                  [0, -0.29],
                  [0.12, -0.24],
                  [0.14, -0.04],
                  [-0.19, -0.04],
                  [-0.2, 0.12],
                  [0.17, 0.12],
                  [0.18, 0.29],
                  [-0.34, 0.29],
                ],
            0.414,
            0.06,
            0.012,
          );
          break;
        case "react":
          for (let i = 0; i < 3; i++)
            ring(
              ["#138dd8", "#65ffff"],
              0,
              0,
              0.8,
              0.069,
              0.33,
              Math.PI * 2,
              (i * Math.PI) / 3,
            ).scale.y = 0.4;
          dot(aqua, 0, 0, 0.174);
          break;
        case "stream":
          solid(
            ["#ff7c26", "#ffd56a"],
            [
              [-0.39, -0.36],
              [0, 0.54],
              [0.39, -0.36],
            ],
          );
          solid(
            ["#e61d4d", "#ff805b"],
            [
              [-0.75, 0.3],
              [0.42, -0.46],
              [-0.43, -0.46],
            ],
            0.5,
          );
          solid(
            ["#bd164a", "#ff354e"],
            [
              [0.75, 0.3],
              [-0.42, -0.46],
              [0.43, -0.46],
            ],
            0.7,
          );
          break;
        case "neural":
          for (const s of [-1, 1])
            for (let i = -1; i <= 1; i++)
              for (const j of [-1, 1])
                line(white, s * 0.54, j * 0.38, 0, i * 0.54, 0.045);
          for (const s of [-1, 1])
            for (const j of [-1, 1]) dot(aqua, s * 0.54, j * 0.38, 0.12);
          for (let i = -1; i <= 1; i++) dot(yellow, 0, i * 0.54, 0.12);
          break;
        case "curve":
          dot(orange, 0.26, 0.13, 0.48);
          dot(blue, -0.34, -0.19, 0.34);
          stroke(
            white,
            [
              [-0.67, -0.27],
              [-0.31, -0.36],
              [0.24, 0.12],
              [0.73, 0.24],
            ],
            0.058,
            0.89,
          );
          break;
        case "wave":
          stroke(
            teal,
            [
              [-0.81, 0],
              [-0.48, 0.51],
              [-0.2, 0.31],
              [0.17, -0.34],
              [0.45, -0.52],
              [0.81, 0],
            ],
            0.115,
          );
          break;
        case "cube":
          for (const i of [-1, 1])
            for (const j of [-1, 1])
              box(
                i === j ? aqua : white,
                i * 0.28,
                j * 0.28,
                0.5,
                0.5,
                0.4,
                0.055,
                0,
                0.38,
              );
          break;
        case "bars":
          for (let i = -1; i <= 1; i++)
            box(
              [yellow, white, "#ff5790"][i + 1],
              i * 0.39,
              i * 0.14,
              0.23,
              0.98,
            );
          break;
        case "vision":
          for (let i = 0; i < 3; i++)
            ring(
              [red, green, aqua][i],
              0.44 * Math.sin(i * 2.094),
              0.44 * Math.cos(i * 2.094),
              0.24,
              0.088,
              0.34,
              5,
              i * 4.189 - 0.93,
            );
          break;
        case "bolt":
          solid(
            ["#ff8c00", "#ffe862"],
            [
              [0.15, 0.79],
              [-0.49, -0.08],
              [-0.08, -0.08],
              [-0.18, -0.76],
              [0.48, 0.16],
              [0.06, 0.16],
            ],
          );
          break;
        case "motor":
          put(
            new T.CylinderGeometry(0.54, 0.54, 1.02, 40).rotateZ(Math.PI / 2),
            blue,
          );
          for (const a of [-1, 1])
            put(
              new T.CylinderGeometry(0.57, 0.57, 0.12, 40).rotateZ(Math.PI / 2),
              white,
              a * 0.47,
            );
          put(
            new T.CylinderGeometry(0.15, 0.15, 0.42, 32).rotateZ(Math.PI / 2),
            yellow,
            0.69,
          );
          for (let k = -1; k < 2; k++)
            box(aqua, 0, k * 0.22, 0.78, 0.065, k === 0 ? 0.84 : 0.79);
          break;
        case "gear":
          for (let i = 0; i < 10; i++)
            box(
              white,
              0.54 * Math.sin(i * 0.628),
              0.54 * Math.cos(i * 0.628),
              0.2,
              0.3,
              0.33,
              0.04,
              -i * 0.628,
            );
          ring(white, 0, 0, 0.43, 0.138);

          break;
        default:
          throw new Error(id);
      }
      // Fit the projected silhouette, leaving transparent space for hover tilt.
      camera.updateMatrixWorld();
      const bounds = new T.Box2();
      const vertex = new T.Vector3();
      scene.updateMatrixWorld();
      scene.traverse((object) => {
        if (!object.isMesh) return;
        const positions = object.geometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
          vertex
            .fromBufferAttribute(positions, i)
            .applyMatrix4(object.matrixWorld)
            .applyMatrix4(camera.matrixWorldInverse);
          bounds.expandByPoint(vertex);
        }
      });
      const center = bounds.getCenter(new T.Vector2());
      const size = bounds.getSize(new T.Vector2());
      const half = Math.max(size.x, size.y) / 1.62;
      camera.left = center.x - half;
      camera.right = center.x + half;
      camera.top = center.y + half;
      camera.bottom = center.y - half;
      camera.updateProjectionMatrix();
      gl.render(scene, camera);
      results[id] = gl.domElement.toDataURL("image/webp", 0.94).split(",")[1];
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.dispose();
      });
    }
    gl.dispose();
    return results;
  });
  await mkdir("public/skills", { recursive: true });
  for (const [id, bytes] of Object.entries(icons))
    await writeFile(
      "public/skills/" + id + ".webp",
      Buffer.from(bytes, "base64"),
    );
  console.log(Object.keys(icons).length, "icons rendered");
} finally {
  await browser.close();
  await server.close();
}
