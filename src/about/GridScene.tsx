import { createRoot, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { Mesh, OrthographicCamera } from "three";
import { gsap } from "gsap";
import { assembly, lighting } from "./stations";

function Network({ active, hover }: { active: number; hover: number }) {
  const root = useMemo(assembly, []),
    lights = useMemo(lighting, []);
  const { invalidate, gl, camera, setSize } = useThree();
  useEffect(() => {
    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize(width, height);
    });
    resize.observe(gl.domElement.parentElement!);
    return () => resize.disconnect();
  }, [gl, setSize]);
  useEffect(() => {
    const board = gl.domElement.closest(".network-map") as HTMLElement;
    const targets = [camera.position, ...root.children.map((m) => m.rotation)];
    let frame = 0;
    let pointerX: number | undefined;
    let motion: gsap.core.Tween | undefined;
    function follow(e: Event) {
      pointerX = e instanceof PointerEvent && e.type === "pointermove"
        ? e.clientX : undefined;
      if (!frame) frame = requestAnimationFrame(update);
    }
    function update() {
      frame = 0;
      const rect = board.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) {
        motion?.kill();
        return;
      }
      const dx =
        pointerX !== undefined
          ? (pointerX - rect.left) / rect.width - 0.5
          : 0;
      const dy =
        (rect.top + rect.height * 0.5 - innerHeight * 0.5) / innerHeight;
      // All targets share the same easing and need only one render per update.
      motion?.kill();
      motion = gsap.to(targets, {
        x: (i: number) => i === 0 ? dx * 12 : 0.48 + dy * 0.12,
        y: (i: number) => i === 0 ? dy * 12 : -0.6 + dx * (i - 1 === hover ? 0.84 : 0.22),
        duration: 0.52,
        onUpdate: invalidate,
      });
    }
    update();
    board.addEventListener("pointermove", follow);
    board.addEventListener("pointerleave", follow);
    window.addEventListener("scroll", follow);
    return () => {
      board.removeEventListener("pointermove", follow);
      board.removeEventListener("pointerleave", follow);
      window.removeEventListener("scroll", follow);
      cancelAnimationFrame(frame);
      motion?.kill();
    };
  }, [root, hover, camera, gl, invalidate]);
  useEffect(() => {
    root.children.forEach((m, i) => {
      const target =
        (i === 3 ? 35 : 38) * (i === hover ? 1.09 : i === active ? 1.04 : 0.96);
      gsap.to(m.scale, {
        x: target,
        y: target,
        z: target,
        duration: 0.32,
        overwrite: true,
        onUpdate: invalidate,
      });
      gsap.to((m as Mesh).material, {
        emissiveIntensity: i === active ? 0.12 : 0,
        duration: 0.35,
        overwrite: true,
        onUpdate: invalidate,
      });
    });
  }, [active, hover, root, invalidate]);
  useEffect(
    () => () => {
      root.children.forEach((m) => {
        if (m instanceof Mesh) {
          gsap.killTweensOf(m.scale);
          gsap.killTweensOf(m.material);
          m.geometry.dispose();
          m.material.dispose();
        }
      });
    },
    [root],
  );
  return (
    <>
      <primitive object={root} />
      <primitive object={lights} />
    </>
  );
}
export default function GridScene({
  active,
  hover,
  fail,
}: {
  active: number;
  hover: number;
  fail: () => void;
}) {
  const camera = useMemo(() => {
    const c = new OrthographicCamera(-450, 450, 300, -300, 0.1, 2500);
    c.position.z = 1000;
    return Object.assign(c, { manual: true });
  }, []);
  // The scene only renders prebuilt primitives. A custom root avoids registering
  // the entire Three.js catalogue and keeps the same on-demand renderer.
  const canvas = useRef<HTMLCanvasElement>(null);
  const [root, setRoot] = useState<ReturnType<typeof createRoot<HTMLCanvasElement>>>();
  useEffect(() => {
    const node = canvas.current!;
    const parent = node.parentElement!;
    const scene = createRoot(node);
    let disposed = false;
    node.addEventListener("webglcontextlost", fail, { once: true });
    scene.configure({
      camera,
      frameloop: "demand",
      dpr: [1, 1.6],
      gl: { antialias: true, alpha: true },
      size: parent.getBoundingClientRect(),
    }).then(() => {
      if (!disposed) setRoot(scene);
    }).catch(() => {
      if (!disposed) fail();
    });
    return () => {
      disposed = true;
      node.removeEventListener("webglcontextlost", fail);
      scene.unmount();
    };
  }, [camera, fail]);
  useEffect(() => {
    root?.render(<Network active={active} hover={hover} />);
  }, [root, active, hover]);
  return <canvas ref={canvas} style={{ display: "block", width: "100%", height: "100%" }} />;
}
