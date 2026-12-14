import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { Mesh, OrthographicCamera } from "three";
import { gsap } from "gsap";
import { assembly, lighting } from "./stations";

function Network({ active, hover }: { active: number; hover: number }) {
  const root = useMemo(assembly, []),
    lights = useMemo(lighting, []);
  const { invalidate, gl, camera } = useThree();
  useEffect(() => {
    const board = gl.domElement.closest(".network-map") as HTMLElement;
    function follow(e?: Event) {
      const rect = board.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) return;
      const dx =
        e instanceof PointerEvent && e.type === "pointermove"
          ? (e.clientX - rect.left) / rect.width - 0.5
          : 0;
      const dy =
        (rect.top + rect.height * 0.5 - innerHeight * 0.5) / innerHeight;
      gsap.to(camera.position, {
        y: dy * 12,
        x: dx * 12,
        duration: 0.52,
        overwrite: true,
        onUpdate: invalidate,
      });
      root.children.forEach((m, i) =>
        gsap.to(m.rotation, {
          x: 0.48 + dy * 0.12,
          y: -0.6 + dx * (i === hover ? 0.84 : 0.22),
          duration: 0.52,
          overwrite: true,
          onUpdate: invalidate,
        }),
      );
    }
    follow();
    board.addEventListener("pointermove", follow);
    board.addEventListener("pointerleave", follow);
    window.addEventListener("scroll", follow);
    return () => {
      board.removeEventListener("pointermove", follow);
      board.removeEventListener("pointerleave", follow);
      window.removeEventListener("scroll", follow);
      gsap.killTweensOf(camera.position);
      root.children.forEach((m) => gsap.killTweensOf(m.rotation));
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
  return (
    <Canvas
      camera={camera}
      frameloop="demand"
      dpr={[1, 1.6]}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl }) =>
        gl.domElement.addEventListener("webglcontextlost", fail, { once: true })
      }
    >
      <Network active={active} hover={hover} />
    </Canvas>
  );
}
