import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const ink = "#17222e",
  white = "#e7ebdc",
  lime = "#b4f63b",
  gold = "#ffb337",
  steel = "#758999",
  cyan = "#46ebe4",
  oak = "#bf7847";
const pi = Math.PI;
type Point = [number, number, number];

// Bake transforms and colours into one static mesh for each miniature.
export function model(key: string) {
  const parts: T.BufferGeometry[] = [];
  function put(
    shape: T.BufferGeometry,
    c: string,
    x: number,
    y: number,
    z: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    const g = shape.index ? shape.toNonIndexed() : shape;
    if (g !== shape) shape.dispose();
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z);
    const col = new T.Color(c),
      rgb = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < rgb.length; i += 3) col.toArray(rgb, i);
    g.setAttribute("color", new T.BufferAttribute(rgb, 3));
    parts.push(g);
  }
  function box(
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0.035,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    put(
      r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
      c,
      x,
      y,
      z,
      rx,
      ry,
      rz,
    );
  }
  function tube(
    c: string,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    rx = 0,
    rz = 0,
    top = r,
  ) {
    put(new T.CylinderGeometry(top, r, h, 32), c, x, y, z, rx, 0, rz);
  }
  function ball(
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
    rz = 0,
  ) {
    put(new T.SphereGeometry(1, 16, 12).scale(w, h, d), c, x, y, z, 0, 0, rz);
  }
  function ring(
    c: string,
    x: number,
    y: number,
    z: number,
    r: number,
    t: number,
    rx = 0,
    arc = pi * 2,
    rz = 0,
  ) {
    put(new T.TorusGeometry(r, t, 8, 40, arc), c, x, y, z, rx, 0, rz);
  }
  function line(c: string, a: Point, b: Point, r = 0.03) {
    const v = new T.Vector3(...a),
      u = new T.Vector3(...b),
      mid = v.clone().lerp(u, 0.5);
    const g = new T.CylinderGeometry(r, r, u.distanceTo(v), 8);
    g.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        u.sub(v).normalize(),
      ),
    );
    put(g, c, mid.x, mid.y, mid.z);
  }
  function tile(c: string) {
    box(ink, 0, -0.21, 0, 5, 0.38, 3.3, 0.17);
    box(c, 0, -0.08, 0, 4.98, 0.19, 3.28, 0.09);
  }
  function plant(x: number, z: number, y = 0) {
    tube("#ec8752", x, y + 0.18, z, 0.19, 0.36, 0, 0, 0.26);
    tube("#57372a", x, y + 0.37, z, 0.21, 0.03);
    for (const i of [-1, 0, 1])
      ball(
        i ? "#61bc56" : lime,
        x + i * 0.13,
        y + 0.58,
        z,
        0.099,
        0.31,
        0.09,
        -i * 0.65,
      );
  }
  if (key === "farm") {
    box("#754831", 0, -0.24, 0, 5, 0.53, 3.5, 0.18);
    box("#7eab37", 0, 0, 0, 5.02, 0.18, 3.51, 0.09);
    for (let i = 0; i < 5; i++) {
      const x = -2 + i * 0.74;
      box("#90542b", x, 0.12, 0.68, 0.62, 0.18, 1.78, 0.09);
      for (let j = 0; j < 4; j++) {
        const z = 0.06 + j * 0.4;
        for (const s of [-1, 1])
          ball(
            i % 2 ? "#aee139" : "#4da544",
            x + s * 0.1,
            0.34,
            z,
            0.105,
            0.25,
            0.1,
            -s * 0.75,
          );
        ball(i % 2 ? gold : lime, x, 0.43, z, 0.1, 0.2, 0.09);
      }
    }
    box("#d95830", -0.82, 0.73, -0.96, 1.54, 1.3, 1.1);
    const gable = new T.Shape();
    gable.moveTo(-0.77, 0);
    gable.lineTo(0, 0.49);
    gable.lineTo(0.77, 0);
    gable.closePath();
    put(
      new T.ExtrudeGeometry(gable, { depth: 1.1, bevelEnabled: false }),
      "#d95830",
      -0.82,
      1.36,
      -1.51,
    );
    for (const s of [-1, 1]) {
      box(
        ink,
        -0.82 + s * 0.48,
        1.56,
        -0.96,
        1.22,
        0.14,
        1.48,
        0.035,
        0,
        0,
        -s * 0.56,
      );
      box(white, -0.82 + s * 0.31, 0.59, -0.39, 0.055, 0.96, 0.075);
      line(
        white,
        [-0.82 + s * 0.28, 0.15, -0.32],
        [-0.82 - s * 0.28, 1, -0.32],
      );
    }
    box("#893925", -0.82, 0.58, -0.386, 0.58, 0.94, 0.045);
    box(white, -0.82, 1.06, -0.34, 0.72, 0.08, 0.08);
    tube("#c7d0c1", 0.6, 0.79, -1, 0.41, 1.43);
    ball(steel, 0.6, 1.52, -1, 0.42, 0.31, 0.42);
    for (const y of [0.36, 1.3]) ring(steel, 0.6, y, -1, 0.41, 0.035, pi / 2);
    for (const x of [-2.08, 1.86]) {
      tube(oak, x, 0.62, -0.92, 0.115, 1.1);
      for (let i = 0; i < 3; i++)
        tube(
          ["#21775a", "#319753", "#78c438"][i],
          x,
          1 + i * 0.41,
          -0.92,
          0.5 - i * 0.07,
          0.94,
          0,
          0,
          0.03,
        );
    }
    for (const z of [0.2, 1.24]) box(white, 2, 0.5, z, 0.12, 0.87, 0.12);
    for (const y of [0.4, 0.75]) box(white, 2, y, 0.72, 0.08, 0.1, 1.46);
  }
  if (key === "room") {
    tile("#bd9676");
    box("#405967", 0, 1.27, -1.55, 5, 2.54, 0.16);
    box("#54737c", -2.42, 1.27, 0, 0.16, 2.54, 3.22);
    box("#92e7ed", -2.32, 1.58, -0.12, 0.045, 1.4, 1.75);
    for (const z of [-1, -0.12, 0.77])
      box(white, -2.27, 1.58, z, 0.08, 1.48, 0.06);
    for (const y of [0.84, 1.56, 2.31])
      box(white, -2.27, y, -0.12, 0.08, 0.065, 1.84);
    box("#4d8786", -0.25, 0.05, 0.56, 2.7, 0.06, 1.66);
    box("#207076", -0.67, 0.36, -0.75, 2.67, 0.58, 1.12, 0.15);
    box("#34969b", -0.67, 0.82, -1.17, 2.67, 0.96, 0.33, 0.14);
    for (const x of [-1.24, -0.1])
      box("#60babe", x, 0.65, -0.58, 1.07, 0.22, 0.81, 0.09);
    for (const x of [-1.88, 0.55])
      box("#329297", x, 0.68, -0.72, 0.31, 0.63, 1.08, 0.12);
    box(gold, -1.3, 0.98, -0.83, 0.57, 0.54, 0.21, 0.08, -0.22, 0, 0.18);
    tube(oak, 0.05, 0.32, 0.69, 0.16, 0.55);
    tube("#f4cc94", 0.05, 0.63, 0.69, 0.61, 0.11);
    plant(1.73, -0.83);
    box(white, 1.35, 1.87, -1.37, 0.67, 0.59, 0.22, 0.09);
    ball(ink, 1.35, 1.9, -1.24, 0.19, 0.19, 0.12);
    ball(cyan, 1.35, 1.9, -1.13, 0.085);
    for (let i = 0; i < 3; i++)
      ring(
        cyan,
        1.35,
        1.9,
        -1.06 + i * 0.29,
        0.32 + i * 0.14,
        0.024,
        0,
        pi * 0.68,
        0.5,
      );
    tube(ink, 1.57, 0.06, 0.72, 0.32, 0.08);
    for (const x of [1.46, 1.68]) tube("#415072", x, 0.28, 0.72, 0.082, 0.4);
    for (const x of [1.32, 1.82])
      ball("#ffac60", x, 0.72, 0.72, 0.077, 0.22, 0.09);
    ball("#ffac60", 1.57, 1.21, 0.72, 0.21);
    box("#f08843", 1.57, 0.68, 0.72, 0.44, 0.64, 0.37, 0.16);
  }
  if (key === "vault") {
    tile("#354657");
    box("#627387", -0.54, 1.34, -0.34, 2.98, 2.68, 1.85, 0.21);
    box(ink, -0.54, 1.37, 0.59, 2.72, 2.4, 0.16, 0.16);
    box("#405267", -0.54, 1.37, 0.69, 2.54, 2.22, 0.16, 0.12);
    for (const y of [0.68, 2]) tube("#a5b3bf", -1.86, y, 0.73, 0.105, 0.51);
    tube(steel, -0.54, 1.36, 0.8, 0.99, 0.18, pi / 2);
    tube(ink, -0.54, 1.36, 0.94, 0.84, 0.13, pi / 2);
    ring(gold, -0.54, 1.36, 1.18, 0.64, 0.061);
    for (let i = 0; i < 8; i++) {
      const a = (i * pi) / 4;
      line(
        "#ffd484",
        [-0.54, 1.36, 1.18],
        [-0.54 + 0.64 * Math.cos(a), 1.36 + 0.64 * Math.sin(a), 1.18],
        0.041,
      );
      ball(
        white,
        -0.54 + 0.91 * Math.cos(a),
        1.36 + 0.91 * Math.sin(a),
        0.91,
        0.036,
      );
    }
    tube(gold, -0.54, 1.36, 1.17, 0.23, 0.25, pi / 2);
    tube(steel, -0.54, 1.36, 1.32, 0.1, 0.08, pi / 2);
    for (const [x, z, n] of [
      [1.58, -0.52, 10],
      [1.53, 0.39, 7],
      [1.01, 1.09, 4],
      [1.89, 1, 2],
    ]) {
      for (let i = 0; i < n; i++)
        tube(i % 2 ? "#f7a832" : "#ffd66a", x, 0.08 + i * 0.14, z, 0.395, 0.13);
      ring("#d99622", x, n * 0.14 + 0.02, z, 0.31, 0.017, pi / 2);
    }
  }
  if (key === "study") {
    tile("#b58261");
    box(ink, 0, 0.11, 0.15, 2.95, 0.16, 2.09, 0.085);
    box(steel, 0, 0.21, 0.85, 2.8, 0.11, 1.4);
    box(ink, 0, 1.24, -0.33, 2.96, 2.02, 0.16, 0.1);
    box("#212d54", 0, 1.24, -0.238, 2.76, 1.8, 0.04);
    box("#9b91fe", -0.98, 1.24, -0.2, 0.64, 1.74, 0.03);
    for (let i = 0; i < 5; i++)
      box(white, -0.98, 1.96 - i * 0.22, -0.17, 0.43, 0.056, 0.03);
    ring("#454f85", 0.37, 1.54, -0.17, 0.41, 0.078);
    ring(lime, 0.37, 1.54, -0.15, 0.41, 0.08, 0, 4.7);
    for (let i = 0; i < 6; i++)
      box(
        i % 2 ? "#c3acff" : "#7498ff",
        -0.36 + i * 0.29,
        0.66,
        -0.18,
        0.16,
        0.18 + (i % 3) * 0.14,
        0.04,
      );
    for (let i = 0; i < 11; i++)
      for (let j = 0; j < 3; j++)
        box(
          ink,
          -1.17 + i * 0.23,
          0.29,
          0.35 + j * 0.23,
          0.2,
          0.05,
          0.17,
          0.01,
        );
    box("#adbbca", 0, 0.28, 1.21, 0.85, 0.03, 0.42);
    for (let i = 0; i < 4; i++) {
      const y = i * 0.23 + 0.13;
      box(
        ["#ea773d", "#514488", "#5585b5", "#e6a533"][i],
        1.96,
        y,
        0.47,
        0.95,
        0.22,
        1.48,
      );
      box(white, 1.94, y, 0.5, 0.89, 0.14, 1.46);
    }
    plant(-1.96, -0.83);
    tube("#fbac4a", -1.88, 0.36, 0.66, 0.31, 0.69);
    tube("#472d20", -1.88, 0.71, 0.66, 0.26, 0.03);
    ring("#fbac4a", -2.19, 0.42, 0.66, 0.19, 0.055);
  }
  if (key === "robot") {
    tube(ink, 0, -0.16, 0, 1.81, 0.32);
    ring(cyan, 0, 0.005, 0, 1.67, 0.035, pi / 2);
    box(white, 0, 0.68, 0, 1.63, 1.28, 1.27, 0.42);
    box(ink, 0, 0.75, 0.61, 0.89, 0.5, 0.15, 0.1);
    for (let i = -2; i <= 2; i++)
      box(
        cyan,
        i * 0.125,
        0.75,
        0.705,
        0.055,
        0.15 + 0.16 * Math.cos(i * 1.75),
        0.04,
      );
    tube(steel, 0, 1.41, 0, 0.45, 0.33);
    box(white, 0, 2.27, 0, 2.66, 1.66, 1.68, 0.52);
    box("#0d1828", 0, 2.27, 0.73, 2.32, 1.27, 0.51, 0.25);
    for (const s of [-1, 1]) {
      box(cyan, s * 0.52, 2.37, 1, 0.21, 0.39, 0.09, 0.09);
      box("#39bac6", s * 1.32, 2.24, 0, 0.33, 0.91, 0.8, 0.15);
      ball(white, s * 1.05, 0.72, 0, 0.265, 0.53, 0.29, -s * 0.32);
    }
    ring(cyan, 0, 2.2, 1, 0.25, 0.035, 0, pi * 0.74, pi * 1.13);
    line(steel, [0, 3, 0], [0.17, 3.57, 0], 0.052);
    ball(lime, 0.17, 3.57, 0, 0.145);
    box("#36ab9d", -1.77, 2.88, 0.37, 1.27, 0.69, 0.3, 0.14);
    for (const x of [-2.1, -1.8, -1.5]) ball(white, x, 2.9, 0.54, 0.074);
  }
  if (key === "airfield") {
    tile("#749644");
    box("#414b59", 0, 0.028, 0, 4.95, 0.035, 1.35, 0);
    for (const s of [-1, 1]) {
      box(white, 0, 0.05, s * 0.58, 4.9, 0.008, 0.024, 0);
      for (let i = -3; i <= 3; i++)
        box(white, s * 2.16, 0.05, i * 0.135, 0.33, 0.008, 0.065, 0);
      for (let i = -4; i <= 4; i++)
        ball(gold, i * 0.51, 0.075, 0.74 * s, 0.035);
    }
    for (let i = -4; i <= 4; i++)
      box(white, i * 0.43, 0.05, 0, 0.23, 0.008, 0.04, 0);
    // Glazed control tower, hangar doors and marker beacon.
    box("#dcdac9", -1.63, 0.36, -1.04, 0.46, 0.7, 0.46);
    for (const y of [0.27, 0.52])
      box("#536884", -1.63, y, -0.8, 0.31, 0.1, 0.025, 0);
    box(ink, -1.63, 0.74, -1.04, 0.7, 0.09, 0.68);
    box("#377797", -1.63, 0.93, -1.04, 0.58, 0.3, 0.54);
    for (const x of [-1.89, -1.63, -1.37])
      box(white, x, 0.93, -0.76, 0.025, 0.3, 0.03, 0);
    box(white, -1.63, 1.1, -1.04, 0.73, 0.08, 0.7);
    tube(steel, -1.63, 1.26, -1.04, 0.018, 0.29);
    ball("#ff4020", -1.63, 1.41, -1.04, 0.047);
    box("#8197a9", -0.4, 0.26, -1.13, 1.65, 0.5, 0.8);
    for (const s of [-1, 1])
      box(
        "#c0cfdf",
        -0.4,
        0.58,
        -1.13 + s * 0.22,
        1.72,
        0.06,
        0.48,
        0.01,
        s * 0.36,
      );
    for (let i = 0; i < 7; i++)
      box(ink, -1 + i * 0.2, 0.24, -0.723, 0.185, 0.43, 0.02, 0);
    for (const x of [0.66, 0.99, 1.38, 1.78, 2.12]) {
      tube(oak, x, 0.15, -1.28, 0.044, 0.25);
      put(
        new T.IcosahedronGeometry(0.21, 0).scale(1, 1.6, 1),
        x > 1.5 ? "#31734d" : "#508143",
        x,
        0.43,
        -1.28,
      );
    }
    // Indian tricolour with a 24-spoke Ashoka Chakra.
    const pole = 1.17;
    tube(white, pole, 0.08, 1.06, 0.18, 0.14);
    tube(steel, pole, 1.24, 1.06, 0.021, 2.45);
    ball(gold, pole, 2.48, 1.06, 0.048);
    for (const [i, c] of ["#ff8628", "#fff", "#128807"].entries())
      box(c, pole + 0.51, 2.31 - i * 0.22, 1.06, 0.99, 0.22, 0.018, 0);
    for (const s of [-1, 1]) {
      const z = 1.06 + s * 0.012;
      ring("#000080", pole + 0.51, 2.09, z, 0.094, 0.008);
      for (let i = 0; i < 12; i++)
        box(
          "#000080",
          pole + 0.51,
          2.09,
          z,
          0.006,
          0.19,
          0.003,
          0,
          0,
          0,
          (i * pi) / 12,
        );
    }
    // Cadet in light blue shirt, dark trousers and a beret.
    const x = -1.66,
      z = 1.18,
      blue = "#77b9ee",
      navy = "#182740",
      skin = "#a96238";
    tube("#c5c9c0", x, 0.045, z, 0.41, 0.08);
    for (const s of [-1, 1]) {
      box(ink, x + s * 0.104, 0.14, z + 0.04, 0.16, 0.11, 0.27, 0.04);
      tube(navy, x + s * 0.105, 0.41, z, 0.082, 0.52, 0, 0, 0.105);
      box(
        blue,
        x + s * 0.218,
        0.92,
        z,
        0.13,
        0.24,
        0.21,
        0.045,
        0,
        0,
        s * 0.14,
      );
      line(
        skin,
        [x + s * 0.23, 0.81, z],
        [x + s * 0.23, 0.61, z + 0.045],
        0.048,
      );
      ball(skin, x + s * 0.23, 0.61, z + 0.045, 0.055, 0.076, 0.05);
      box(navy, x + s * 0.145, 1.043, z, 0.13, 0.026, 0.12, 0.01);
      box("#b1d8f2", x + s * 0.091, 0.92, z + 0.126, 0.11, 0.085, 0.014, 0.005);
    }
    box(blue, x, 0.855, z, 0.36, 0.38, 0.26, 0.064);
    box(navy, x, 0.66, z, 0.39, 0.08, 0.27, 0.024);
    box(gold, x, 0.66, z + 0.14, 0.065, 0.056, 0.01, 0);
    tube(skin, x, 1.07, z, 0.087, 0.13);
    ball(skin, x, 1.22, z, 0.162, 0.19, 0.16);
    for (const s of [-1, 1])
      ball(ink, x + s * 0.061, 1.241, z + 0.145, 0.014, 0.02, 0.012);
    ball(navy, x, 1.36, z, 0.198, 0.084, 0.19, -0.13);
    ball(gold, x + 0.065, 1.37, z + 0.174, 0.034);
    ball("#dc3138", x + 0.09, 1.463, z + 0.14, 0.029, 0.087, 0.03, -0.25);
  }
  if (key === "virus") {
    // Stylised 6.5 m fuselage and 10.71 m high wing, nose toward -X.
    const paint = "#f9fbff",
      stripe = "#ed541d";
    ball(paint, -1.51, 0, 0, 1.73, 0.57, 0.63);
    tube(paint, 1.05, 0.03, 0, 0.5, 4.15, 0, -pi / 2, 0.1);
    ball("#16354a", -1.48, 0.32, 0, 1.04, 0.57, 0.636);
    box(paint, -1.23, 0.81, 0, 1.02, 0.16, 10.71, 0.078);
    for (const s of [-1, 1]) {
      box(stripe, -1.23, 0.818, s * 5.09, 1.025, 0.167, 0.38, 0.05);
      box("#235086", -1.23, 0.818, s * 4.71, 1.025, 0.167, 0.13, 0.03);
      line(paint, [-1.22, 0.78, 0.49 * s], [-1.18, 0.11, 0.64 * s], 0.046);
      line(stripe, [-2.75, -0.04, 0.392 * s], [-1.45, -0.08, 0.62 * s], 0.058);
      line(stripe, [-1.45, -0.08, 0.62 * s], [3, 0.04, 0.112 * s], 0.05);
      line(steel, [-0.86, -0.29, 0.25 * s], [-0.59, -0.85, 0.94 * s], 0.045);
      ball(paint, -0.59, -0.85, 0.94 * s, 0.29, 0.13, 0.1);
      tube(ink, -0.59, -0.92, 0.94 * s, 0.117, 0.1, pi / 2);
    }
    line(steel, [-2.65, -0.26, 0], [-2.65, -0.88, 0], 0.042);
    ball(ink, -2.65, -0.92, 0, 0.13, 0.13, 0.08);
    box(paint, 2.77, 0.63, 0, 0.71, 1.4, 0.145, 0.07, 0, 0, -0.27);
    box(stripe, 2.82, 0.85, 0, 0.71, 0.22, 0.15, 0.03);
    box(paint, 2.95, 1.33, 0, 0.64, 0.1, 2.55, 0.05);
    ball(stripe, -3.23, 0, 0, 0.26, 0.19, 0.19);
    box(ink, -3.29, 0, 0, 0.065, 1.91, 0.112, 0.03, 0.61);
  }

  const geometry = mergeGeometries(parts);
  parts.forEach((g) => g.dispose());
  if (key === "airfield") geometry.translate(0, -1.02, 0);
  else if (key !== "virus") geometry.center();
  return geometry;
}
