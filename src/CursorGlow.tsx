import { useEffect, useRef } from "react";

export function CursorGlow({ paused }: { paused: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (paused) return;
    const layer = root.current!;
    const allowed = matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)",
    );
    const trail = Array.from(layer.querySelectorAll("i"), (node) => ({
      node, x: 0, y: 0,
    }));
    const ring = layer.querySelector("span")!;
    let frame = 0, last = 0, x = 0, y = 0;
    let ripple: Animation | undefined;
    function reset() {
      cancelAnimationFrame(frame);
      frame = last = 0;
      layer.hidden = true;
      ripple?.cancel();
    }
    function draw(now: number) {
      const dt = Math.max(0, now - last);
      last = now;
      frame = 0;
      trail.forEach((dot, i) => {
        const ease = 1 - Math.exp(-dt / (24 + 30 * i));
        dot.x += (x - dot.x) * ease;
        dot.y += (y - dot.y) * ease;
        const distance = Math.hypot(x - dot.x, y - dot.y);
        dot.node.style.transform = `translate3d(${dot.x}px,${dot.y}px,0)`;
        dot.node.style.opacity = distance > 0.25 ? String(Math.min(1, distance / 22)) : "0";
        if (distance > 0.25 && !frame) frame = requestAnimationFrame(draw);
      });
    }
    function point(e: PointerEvent) {
      if (!allowed.matches || e.pointerType !== "mouse" ||
          (e.target instanceof Element && e.target.closest("input,textarea,[contenteditable]"))) {
        if (!layer.hidden) reset();
        return;
      }
      x = e.clientX;
      y = e.clientY;
      if (layer.hidden) {
        for (const dot of trail) {
          dot.x = x;
          dot.y = y;
          dot.node.style.opacity = "0";
        }
        layer.hidden = false;
      }
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
      if (e.type === "pointerdown" && e.button === 0) {
        ripple?.cancel();
        const at = `translate3d(${x}px,${y}px,0)`;
        ripple = ring.animate(
          [
            { transform: at + " scale(.25)", opacity: 1 },
            { transform: at + " scale(1.6)", opacity: 0 },
          ],
          { duration: 370, easing: "ease-out" },
        );
      }
    }
    window.addEventListener("pointermove", point, { passive: true });
    window.addEventListener("pointerdown", point, { passive: true });
    document.documentElement.addEventListener("pointerleave", reset);
    window.addEventListener("blur", reset);
    allowed.addEventListener("change", reset);
    return () => {
      reset();
      window.removeEventListener("pointermove", point);
      window.removeEventListener("pointerdown", point);
      document.documentElement.removeEventListener("pointerleave", reset);
      window.removeEventListener("blur", reset);
      allowed.removeEventListener("change", reset);
    };
  }, [paused]);
  return (
    <div className="cursor-glow" ref={root} aria-hidden="true" hidden>
      <i /><i /><i /><span />
    </div>
  );
}
