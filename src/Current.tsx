import { useEffect, useRef } from "react";
import "./current.css";

export function Current({ paused }: { paused: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  useEffect(() => {
    const canvas = ref.current!,
      hero = document.getElementById("home")!;
    let ctx: CanvasRenderingContext2D | null = null;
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
    let colors: (CanvasGradient | string)[] = [];
    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      // A hard colour stop follows the seam between the lime cover and the page.
      const edge = Math.round(
        Math.max(0, Math.min(height, heroHeight - window.scrollY)),
      );
      if (edge !== boundary) {
        boundary = edge;
        const context = ctx;
        colors = ["#c6ff3d", "#81f3da"].map((color) => {
          if (!edge) return color;
          const dark = "rgba(40,65,4,.62)";
          if (edge === height) return dark;
          const gradient = context.createLinearGradient(0, 0, 0, height);
          gradient.addColorStop(edge / height, dark);
          gradient.addColorStop(edge / height, color);
          return gradient;
        });
      }

      const small = width < 700 || compact.matches;
      const columns = Math.min(small ? 85 : 164, Math.ceil(width / 10));
      const rows = small ? 10 : 16;
      const tau = Math.PI * 2;
      const phase = time + window.scrollY * 0.00048;
      const radius = small ? 118 : 185;
      const links = new Path2D();
      const lights = new Path2D();
      const halos = new Path2D();
      function dot(
        path: CanvasRenderingContext2D | Path2D,
        px: number,
        py: number,
        r: number,
      ) {
        path.moveTo(px + r, py);
        path.arc(px, py, r, 0, tau);
      }
      // Draw each strand in one batch. Bright packets travel in opposing directions.
      for (let j = 0; j < rows; j++) {
        const depth = j / (rows - 1);
        const strand = j % 5 === 0;
        const packet = (time * (j % 2 ? 0.24 : -0.19) + j * 0.38197) % 1;
        const trace = strand ? new Path2D() : null;
        ctx.fillStyle = colors[j % 3 === 0 ? 1 : 0];
        ctx.beginPath();
        for (let i = 0; i <= columns; i++) {
          const u = i / columns;
          let px = u * width;
          let py =
            height *
            (0.52 +
              0.18 * Math.sin(u * tau + phase + depth * 2.25) +
              0.072 * Math.sin(u * 10 - phase * 1.4 + depth * 2.9) +
              0.15 * (depth - 0.5));
          const dx = px - x,
            dy = py - y;
          const force =
            influence *
            Math.max(0, 1 - (dx * dx + dy * dy) / (radius * radius)) ** 2;
          px += force * (dx * 0.62 - dy * 0.32);
          py += force * (dy * 0.62 + dx * 0.32);
          let crest = 0;
          for (const wave of waves) {
            const age = (time - wave.start) / 0.42;
            const a = px - wave.x,
              b = py - wave.y;
            if (Math.abs(a) > 330 || Math.abs(b) > 330) continue;
            const distance = Math.sqrt(a * a + b * b);
            const lift =
              Math.max(0, 1 - Math.abs(distance - age * 280) / 48) ** 2 *
              (1 - age);
            crest += lift;
            px += (a * lift * 32) / (distance + 1);
            py += (b * lift * 32) / (distance + 1);
          }
          const gap = Math.abs(u - packet);
          const energy =
            Math.max(0, 1 - Math.abs(gap - Math.round(gap)) / 0.05) ** 2;
          const size =
            0.65 + depth * 0.8 + energy * 1.4 + force * 1.2 + crest * 1.6;
          dot(ctx, px, py, size);
          if (trace) trace.lineTo(px, py);
          if (
            (strand && energy > 0.57) ||
            (force > 0.38 && j % 4 === 0 && i % 4 === 0)
          ) {
            dot(lights, px, py, size);
            dot(halos, px, py, size * 3);
          }
        }
        ctx.globalAlpha = 0.21 + 0.46 * depth;
        ctx.fill();
        if (trace) {
          ctx.strokeStyle = ctx.fillStyle;
          ctx.globalAlpha = 0.18;
          ctx.lineWidth = 0.85;
          ctx.stroke(trace);
        }
      }
      // Ambient nodes make even the space outside the wave responsive.
      for (let layer = 0; layer < 2; layer++) {
        ctx.fillStyle = colors[layer];
        ctx.globalAlpha = 0.46;
        ctx.beginPath();
        const count = Math.min(
          small ? 55 : 130,
          Math.ceil((width * height) / 8500),
        );
        for (let i = layer + 1; i <= count; i += 2) {
          const px = width * ((i * 0.61803) % 1) + 12 * Math.sin(time + i);
          const py = height * ((i * 0.39627 + time * 0.028) % 1);
          const dx = x - px,
            dy = y - py;
          const pull =
            influence *
            Math.max(0, 1 - (dx * dx + dy * dy) / (radius * radius));
          const nx = px + dx * pull * 0.23,
            ny = py + dy * pull * 0.23;
          dot(ctx, nx, ny, 1.3 + 0.46 * Math.sin(i * 32 + time * 2) + pull);
          if (pull > 0.02) {
            links.moveTo(nx, ny);
            links.lineTo(x, y);
            dot(halos, nx, ny, 5 * pull);
            dot(lights, nx, ny, 2 * pull);
          }
        }
        ctx.fill();
      }
      ctx.lineWidth = 1;
      ctx.strokeStyle = colors[1];
      ctx.globalAlpha = 0.38 * influence;
      ctx.stroke(links);
      for (const wave of waves) {
        const age = (time - wave.start) / 0.42;
        ctx.globalAlpha = 0.64 * (1 - age) ** 2;
        ctx.strokeStyle = colors[0];
        ctx.beginPath();
        dot(ctx, wave.x, wave.y, age * 280);
        ctx.stroke();
      }
      ctx.fillStyle = colors[0];
      ctx.globalAlpha = 0.14;
      ctx.fill(halos);
      ctx.globalAlpha = 0.98;
      ctx.fill(lights);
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
      ctx ??= canvas.getContext("2d");
      if (!ctx) return;
      heroHeight = hero.offsetHeight;
      if (width !== canvas.clientWidth || height !== canvas.clientHeight) {
        boundary = -1;
        const dpr = Math.min(
          devicePixelRatio,
          canvas.clientWidth < 720 ? 1.5 : 1.25,
        );
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);
      }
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
  }, [paused]);
  return <canvas ref={ref} aria-hidden="true" className="current" />;
}
