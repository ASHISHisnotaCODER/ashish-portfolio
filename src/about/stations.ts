import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { solar } from "./solar";

export const sites = [
  [215, 133],
  [685, 133],
  [215, 411],
  [685, 411],
];
export function station(index: number) {
  if (index === 3) return solar().center();
  const parts: T.BufferGeometry[] = [];
  const dark = "#222e34",
    silver = "#b6c4c9",
    white = "#edf4ed",
    lime = "#c6ff3d",
    glass = "#29505a",
    mint = "#54e8bc";
  function part(
    g: T.BufferGeometry,
    c: string,
    x: number,
    y: number,
    z: number,
    angle = 0,
  ) {
    const p = g.index ? g.toNonIndexed() : g;
    if (g !== p) g.dispose();
    p.rotateZ(angle).translate(x, y, z);
    const col = new T.Color(c),
      rgb = new Float32Array(p.attributes.position.count * 3);
    for (let i = 0; i < rgb.length; i += 3) col.toArray(rgb, i);
    p.setAttribute("color", new T.BufferAttribute(rgb, 3));
    parts.push(p);
  }
  function box(
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
    angle = 0,
  ) {
    part(
      r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
      c,
      x,
      y,
      z,
      angle,
    );
  }
  function pillar(
    c: string,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    rt = r,
  ) {
    part(new T.CylinderGeometry(rt, r, h, 12), c, x, y, z);
  }
  box(dark, 0, -0.22, 0, 6, 0.42, 4, 0.14);
  box(mint, 0, -0.1, 0, 6.02, 0.045, 4.02, 0.02);
  box("#435055", 0, 0, 0, 6, 0.15, 4, 0.07);
  if (index === 0) {
    // Academic building, stepped entrance and clock.
    for (const s of [-1, 1]) {
      box("#93a5ab", s * 1.64, 0.9, -0.42, 1.83, 1.66, 2);
      for (let j = 0; j < 3; j++) {
        box(white, s * 1.64, 0.61 + j * 0.57, -0.42, 1.98, 0.085, 2.16);
        for (let k = 0; k < 5; k++) {
          box(
            glass,
            s * (0.96 + 0.34 * k),
            0.36 + j * 0.57,
            0.59,
            0.24,
            0.31,
            0.03,
          );
          box(
            glass,
            s * 2.57,
            0.36 + j * 0.57,
            -1.15 + k * 0.36,
            0.04,
            0.31,
            0.24,
          );
        }
      }
      for (let k = 0; k < 2; k++) {
        const x = s * (1.52 + 0.86 * k);
        pillar("#674f38", x, 0.34, 1.15, 0.06, 0.55);
        part(new T.ConeGeometry(0.35, 0.91, 9), "#5eab75", x, 0.81, 1.15);
        part(new T.ConeGeometry(0.26, 0.75, 9), "#98c947", x, 1.12, 1.15);
      }
    }
    box(white, 0, 1.19, -0.21, 1.63, 2.3, 2.36);
    box(glass, 0, 0.81, 1, 0.99, 1.22, 0.12);
    for (const s of [-1, 1]) pillar(silver, s * 0.68, 0.94, 1.12, 0.105, 1.48);
    for (let k = 0; k < 3; k++)
      box(silver, 0, 0.12 + k * 0.1, 1.53 - k * 0.15, 1.87, 0.12, 0.58);
    box(white, 0, 1.56, 1.09, 1.94, 0.15, 0.74);
    box(silver, 0, 2.36, -0.21, 1.88, 0.12, 2.53);
    part(
      new T.CylinderGeometry(0.31, 0.31, 0.08, 24).rotateX(Math.PI / 2),
      dark,
      0,
      1.99,
      1,
    );
    box(lime, 0, 2.08, 1.05, 0.035, 0.19, 0.03);
    box(lime, 0.068, 1.99, 1.05, 0.14, 0.035, 0.03);
  }
  if (index === 1) {
    // Controller with raised processor, traces, edge connectors and pins.
    box("#126452", 0, 0.13, 0, 5.78, 0.14, 3.8, 0.06);
    for (const s of [-1, 1]) {
      for (let i = -3; i <= 3; i++) {
        box("#8be9a1", s * 1.85, 0.214, i * 0.28, 1.72, 0.024, 0.042);
        box(silver, s * 1.13, 0.34, i * 0.28, 0.43, 0.23, 0.108);
        box("#d6ac65", s * 2.53, 0.24, i * 0.28, 0.39, 0.08, 0.14);
        box(white, i * 0.28, 0.32, s * 1.13, 0.1, 0.17, 0.46);
      }
      for (let i = -8; i <= 8; i++) {
        box(dark, i * 0.3, 0.32, s * 1.63, 0.26, 0.22, 0.25);
        box("#fed391", i * 0.3, 0.57, s * 1.63, 0.071, 0.36, 0.071);
      }
      for (const z of [-1.56, 1.56])
        pillar(silver, 2.67 * s, 0.22, z, 0.135, 0.08);
    }
    box("#101d23", 0, 0.5, 0, 2.14, 0.61, 2.14, 0.1);
    box(silver, 0, 0.84, 0, 1.75, 0.12, 1.75, 0.08);
    box("#254340", 0, 0.92, 0, 1.53, 0.09, 1.53);
    for (const x of [-0.36, 0, 0.36])
      for (const z of [-0.36, 0, 0.36])
        box(x === 0 ? lime : mint, x, 0.986, z, 0.29, 0.05, 0.29);
    for (const x of [-1.8, 1.8])
      for (const z of [-0.85, 0.85]) {
        pillar(dark, x, 0.6, z, 0.22, 0.8);
        pillar(silver, x, 1, z, 0.22, 0.05);
      }
  }
  if (index === 2) {
    // Civil airfield with a control tower and runway.
    box("#172229", 0, 0.09, 0.98, 5.9, 0.05, 1.34);
    for (const s of [-1, 1])
      box(white, 0, 0.13, 0.98 + s * 0.53, 5.7, 0.022, 0.035);
    for (let i = -5; i <= 5; i++)
      box(white, i * 0.48, 0.13, 0.98, 0.25, 0.02, 0.06);
    for (const s of [-1, 1])
      for (let i = -2; i <= 2; i++)
        box(lime, s * 2.67, 0.13, 0.98 + i * 0.18, 0.29, 0.02, 0.095);
    pillar(silver, -1.84, 1, -0.84, 0.44, 1.86, 0.29);
    pillar(white, -1.84, 1.94, -0.84, 0.68, 0.2);
    pillar(glass, -1.84, 2.26, -0.84, 0.52, 0.5, 0.72);
    pillar(white, -1.84, 2.55, -0.84, 0.79, 0.12);
    pillar(silver, -1.84, 2.84, -0.84, 0.04, 0.52);
    pillar(lime, -1.84, 3.11, -0.84, 0.082, 0.12);
    for (const x of [-0.36, 1.04]) {
      box(white, x, 0.54, -0.86, 1.34, 0.94, 1.58);
      box(glass, x, 0.53, -0.04, 1.13, 0.83, 0.06);
      for (const s of [-1, 1])
        box(silver, x + s * 0.36, 1.1, -0.86, 0.81, 0.09, 1.75, 0, -s * 0.36);
    }
    pillar(white, 2.17, 0.87, -0.54, 0.038, 1.65);
    for (let i = 0; i < 4; i++)
      part(
        new T.CylinderGeometry(0.18 - 0.023 * i, 0.16 - 0.023 * i, 0.22, 12),
        i % 2 ? white : "#ff754a",
        2.25 + i * 0.19,
        1.65 - i * 0.055,
        -0.54,
        1.29,
      );
  }
  const merged = mergeGeometries(parts);
  parts.forEach((p) => p.dispose());
  return merged.center();
}
export function assembly() {
  const root = new T.Group();
  sites.forEach(([x, y], i) => {
    const mesh = new T.Mesh(
      station(i),
      new T.MeshStandardMaterial({
        emissive: "#91ff43",
        emissiveIntensity: 0,
        vertexColors: true,
        roughness: 0.68,
        metalness: 0.18,
      }),
    );
    mesh.rotation.order = "XYZ";
    mesh.rotation.set(0.48, -0.6, 0);
    mesh.position.set(x - 450, 300 - y, 0);
    mesh.scale.setScalar(i === 3 ? 35 : 38);
    root.add(mesh);
  });
  return root;
}
export function lighting() {
  const lights = new T.Group();
  const key = new T.DirectionalLight("#fffbe6", 2.35),
    rim = new T.DirectionalLight("#89ffdc", 1.65);
  key.position.set(-4, 7, 6);
  rim.position.set(5, 4, -5);
  lights.add(key, rim, new T.HemisphereLight("#ffffff", "#9eafb1", 1.67));
  return lights;
}
