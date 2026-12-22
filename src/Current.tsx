import { useEffect, useRef, useState } from "react";
import { createRenderer, type ParticleFrame } from "./currentRenderer";
import "./current.css";

export function Current({ paused }: { paused: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  const [fallback, setFallback] = useState(false);
  const syncPause = useRef<(value: boolean) => void>(() => {});
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
    syncPause.current(paused);
  }, [paused]);
  useEffect(() => {
    let paused = pausedRef.current;
    const canvas = ref.current!,
      hero = document.getElementById("home")!;

    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0,
      height = 0,
      frame = 0,
      heroHeight = 0,
      time = elapsed.current,
      last = 0,
      x = -1000,
      y = -1000;
    let boundary = -1;
    let targetX = x,
      targetY = y,
      influence = 0,
      tracking = false;
    const waves: { x: number; y: number; start: number }[] = [];
    const compact = matchMedia("(pointer: coarse)");
    function pulse(e: PointerEvent) {
      if (paused || media.matches || !e.isPrimary || e.button !== 0) return;
      point(e);
      if (waves.length === 3) waves.shift();
      waves.push({ x: e.clientX, y: e.clientY, start: time });
    }
    // Keep at most one frame in flight. Slow devices skip stale frames,
    // never queue up old pointer positions or scroll offsets.
    let worker: Worker | undefined;
    let pending: ParticleFrame | undefined;
    let busy = false;
    if (
      !fallback &&
      !media.matches &&
      window.Worker &&
      canvas.transferControlToOffscreen
    ) {
      try {
        worker = new Worker(new URL("./current.worker.ts", import.meta.url), {
          type: "module",
        });
        worker.onerror = () => setFallback(true);
        worker.onmessage = () => {
          if (pending) {
            worker!.postMessage(pending);
            pending = undefined;
          } else busy = false;
        };
        const surface = canvas.transferControlToOffscreen();
        worker.postMessage(surface, [surface]);
      } catch {
        worker?.terminate();
        setFallback(true);
        return;
      }
    }
    const local = worker ? undefined : createRenderer(canvas);
    function draw() {
      const scrollY = window.scrollY;
      boundary = Math.round(
        Math.max(0, Math.min(height, heroHeight - scrollY)),
      );
      const state = {
        width,
        height,
        dpr: Math.min(devicePixelRatio, width < 720 ? 1.5 : 1.25),
        edge: boundary,
        scrollY,
        coarse: compact.matches,
        time,
        x,
        y,
        influence,
        waves,
      };
      if (local) local(state);
      else if (busy) pending = state;
      else {
        busy = true;
        worker!.postMessage(state);
      }
    }
    function tick(now: number) {
      const delta = now - last;
      if (delta >= (compact.matches ? 32 : 16)) {
        const dt = Math.min(delta, 64);
        time += dt * 0.00042;
        last = now;
        const blend = 1 - Math.exp(-dt / 72);
        x += (targetX - x) * blend;
        y += (targetY - y) * blend;
        influence += ((tracking ? 1 : 0) - influence) * blend;
        while (waves.length && time - waves[0].start >= 0.42) waves.shift();
        draw();
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (document.hidden || media.matches || paused) {
        waves.length = 0;
        tracking = false;
        influence = 0;
      }
      if (document.hidden) return;
      heroHeight = hero.offsetHeight;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      draw();
      if (!paused && !media.matches) frame = requestAnimationFrame(tick);
    }
    const resize = new ResizeObserver(sync);
    function syncStatic() {
      if (
        (paused || media.matches) &&
        !document.hidden &&
        (boundary > 0 || window.scrollY < heroHeight)
      )
        draw();
    }
    function point(e: PointerEvent) {
      if (paused || media.matches || !e.isPrimary) return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!tracking) {
        x = targetX;
        y = targetY;
      }
      tracking = true;
    }
    function leave() {
      tracking = false;
    }
    syncPause.current = (value) => {
      paused = value;
      sync();
    };
    resize.observe(canvas);
    resize.observe(hero);
    window.addEventListener("scroll", syncStatic, { passive: true });
    window.addEventListener("pointerup", releaseTouch);
    window.addEventListener("pointerdown", pulse);
    window.addEventListener("pointercancel", leave);
    window.addEventListener("blur", leave);
    function releaseTouch(e: PointerEvent) {
      if (e.pointerType !== "mouse") leave();
    }
    document.documentElement.addEventListener("pointermove", point);
    document.documentElement.addEventListener("pointerleave", leave);
    media.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      worker?.terminate();
      syncPause.current = () => {};
      elapsed.current = time;
      window.removeEventListener("scroll", syncStatic);
      window.removeEventListener("pointerup", releaseTouch);
      window.removeEventListener("pointerdown", pulse);
      window.removeEventListener("pointercancel", leave);
      window.removeEventListener("blur", leave);
      resize.disconnect();
      cancelAnimationFrame(frame);
      document.documentElement.removeEventListener("pointermove", point);
      document.documentElement.removeEventListener("pointerleave", leave);
      media.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [fallback]);
  return (
    <canvas
      key={String(fallback)}
      ref={ref}
      aria-hidden="true"
      className="current"
    />
  );
}
