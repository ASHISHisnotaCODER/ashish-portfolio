export type ParticleFrame = {
  width: number;
  height: number;
  dpr: number;
  edge: number;
  scrollY: number;
  coarse: boolean;
  time: number;
  x: number;
  y: number;
  influence: number;
  waves: { x: number; y: number; start: number }[];
};

export function createRenderer(canvas: HTMLCanvasElement | OffscreenCanvas) {
  const ctx = canvas.getContext("2d") as
    CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
  let boundary = -1;
  let colors: (CanvasGradient | string)[] = [];
  return function draw({
    width,
    height,
    dpr,
    edge,
    scrollY,
    coarse,
    time,
    x,
    y,
    influence,
    waves,
  }: ParticleFrame) {
    if (!ctx) return;
    const w = Math.floor(width * dpr),
      h = Math.floor(height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      boundary = -1;
      canvas.width = w;
      canvas.height = h;
      ctx.scale(dpr, dpr);
    }
    ctx.clearRect(0, 0, width, height);
    // A hard colour stop follows the seam between the lime cover and the page.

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

    const small = width < 700 || coarse;
    const columns = Math.min(small ? 85 : 164, Math.ceil(width / 10));
    const rows = small ? 10 : 16;
    const tau = Math.PI * 2;
    const phase = time + scrollY * 0.00048;
    const radius = small ? 118 : 185;
    const links = new Path2D();
    const lights = new Path2D();
    const halos = new Path2D();
    function dot(
      path:
        CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | Path2D,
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
          influence * Math.max(0, 1 - (dx * dx + dy * dy) / (radius * radius));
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
  };
}
