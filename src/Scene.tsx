import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdaptiveDpr } from "@react-three/drei/core/AdaptiveDpr.js";
import { useEffect, useMemo } from "react";
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { gsap } from "gsap";

function model() {
  const parts: T.BufferGeometry[] = [];
  function add(
    g: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
    c: string,
    rx = 0,
  ) {
    g.rotateX(rx).translate(x, y, z);
    const col = new T.Color(c),
      arr = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < arr.length; i += 3) col.toArray(arr, i);
    g.setAttribute("color", new T.BufferAttribute(arr, 3));
    parts.push(g.index ? g.toNonIndexed() : g);
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    r = 0,
  ) {
    add(new T.BoxGeometry(w, h, d), x, y, z, c, r);
  }
  type Point = [number, number, number];
  function pipe(a: Point, b: Point, r: number, c: string) {
    const u = new T.Vector3(...a),
      v = new T.Vector3(...b),
      mid = u.clone().lerp(v, 0.5);
    const g = new T.CylinderGeometry(r, r, u.distanceTo(v), 6);
    g.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        v.sub(u).normalize(),
      ),
    );
    add(g, mid.x, mid.y, mid.z, c);
  }
  const lime = "#b6f343",
    metal = "#98a5a0",
    black = "#172326";
  box(0, -0.35, 0, 6, 0.48, 4, black);
  box(0, -0.12, 0, 6.03, 0.04, 4.03, lime);
  box(0, -0.05, 0, 6, 0.1, 4, "#354931");
  for (let i = 0; i < 20; i++)
    box(-2.8 + i * 0.29, -0.34, 2, 0.07, 0.28, 0.04, i % 4 ? metal : lime);
  for (const x of [-2.25, -1.05, 0.15])
    for (const z of [-0.42, 0.5, 1.42]) {
      box(x, 0.22, z, 0.08, 0.44, 0.08, metal);
      box(x, 0.45, z, 1.12, 0.075, 0.82, metal, 0.39);
      box(x, 0.49, z, 1.07, 0.04, 0.78, "#183455", 0.39);
      for (let j = -2; j <= 2; j++)
        box(x + j * 0.19, 0.515, z, 0.012, 0.01, 0.77, "#6e96b5", 0.39);
      for (const j of [-0.23, 0, 0.23])
        box(x, 0.518 - j * 0.41, z + j, 1.06, 0.012, 0.014, metal, 0.39);
    }
  for (const x of [-2.65, -2.18, -1.3, -0.81, 0.15, 2.48, 2.1]) {
    const h = 0.72 + 0.28 * Math.cos(x * 10);
    box(x, 0.2, -1.47, 0.1, 0.4, 0.1, "#96603d");
    for (let j = 0; j < 3; j++)
      add(
        new T.ConeGeometry(0.32 - 0.05 * j, h * 0.64, 8),
        x,
        0.39 + j * h * 0.26,
        -1.47,
        ["#325f39", "#578243", "#81a942"][j],
      );
  }
  const X = 1.54,
    Z = -0.33;
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const leg = (i: number): Point => [
        X + s * (0.53 - i * 0.078),
        i * 0.5,
        Z + t * (0.53 - i * 0.078),
      ];
      pipe(leg(0), leg(6), 0.04, metal);
      for (let i = 0; i < 6; i++) {
        const [x, y, z] = leg(i + 1);
        pipe(leg(i), [2 * X - x, y, z], 0.022, metal);
        pipe(leg(i), [x, y, 2 * Z - z], 0.022, metal);
      }
    }
  for (let i = 0; i < 3; i++) {
    const y = 1.85 + i * 0.52,
      w = 1.03 - i * 0.12;
    box(X, y, Z, w * 2, 0.07, 0.16, metal);
    for (const s of [-1, 1]) {
      pipe([X + s * w, y, Z], [X, y + 0.38, Z], 0.025, metal);
      box(X + s * w, y - 0.12, Z, 0.08, 0.24, 0.08, lime);
    }
  }
  for (const x of [1, 1.2, 1.4]) {
    box(x, 0.02, 1.08, 0.042, 0.03, 1.5, lime);
    box(x + (1.9 - x) / 2, 0.02, 1.8, 1.9 - x, 0.03, 0.045, lime);
  }
  box(2.2, 0.32, 1.27, 0.93, 0.64, 0.83, "#a8b7af");
  for (let i = 0; i < 7; i++)
    box(1.85 + i * 0.116, 0.32, 1.7, 0.055, 0.48, 0.08, black);
  for (const x of [1.91, 2.2, 2.49]) box(x, 0.78, 1.3, 0.12, 0.32, 0.12, metal);
  const merged = mergeGeometries(parts);
  parts.forEach((p) => p.dispose());
  return merged;
}
function Island() {
  const geometry = useMemo(model, []);
  const { invalidate, gl, performance } = useThree();
  const pose = useMemo(() => ({ turn: 0, lift: 0 }), []);
  useEffect(() => {
    const el = gl.domElement;
    function move(e?: Event) {
      const b = el.getBoundingClientRect();
      if (b.bottom < 0 || b.top > innerHeight) return;
      const x = e instanceof PointerEvent ? e.clientX / innerWidth - 0.5 : 0;
      gsap.to(pose, {
        turn: (b.top / innerHeight - 0.3) * 0.86 + x * 0.52,
        lift: (b.top / innerHeight) * 0.28,
        duration: 0.65,
        overwrite: true,
        onUpdate: invalidate,
      });
      performance.regress();
    }
    move();
    window.addEventListener("scroll", move);
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("scroll", move);
      window.removeEventListener("pointermove", move);
      gsap.killTweensOf(pose);
      geometry.dispose();
    };
  }, [gl, geometry, invalidate, pose, performance]);
  useFrame(({ camera, size }) => {
    const angle = 0.62 + pose.turn,
      r = 10 * Math.max(1, size.height / size.width);
    camera.position.set(
      r * Math.sin(angle),
      r * (0.58 + pose.lift),
      r * Math.cos(angle),
    );
    camera.lookAt(0, 0.58, 0);
  });
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial vertexColors roughness={0.64} metalness={0.23} />
    </mesh>
  );
}
export default function Scene({ fail }: { fail: () => void }) {
  return (
    <Canvas
      camera={{ fov: 42 }}
      dpr={[0.8, 1.5]}
      frameloop="demand"
      gl={{ alpha: true, antialias: true }}
      onCreated={({ gl }) =>
        gl.domElement.addEventListener("webglcontextlost", fail, { once: true })
      }
      fallback={<span />}
    >
      <AdaptiveDpr />
      <hemisphereLight intensity={1.7} groundColor="#8f9760" />
      <directionalLight position={[-3, 6, 4]} intensity={2.5} />
      <directionalLight position={[3, 3, -5]} intensity={3} color="#ceff7a" />
      <Island />
    </Canvas>
  );
}
