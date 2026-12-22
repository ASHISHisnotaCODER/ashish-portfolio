import { createRenderer, type ParticleFrame } from "./currentRenderer";

let draw: ReturnType<typeof createRenderer>;
self.onmessage = ({ data }: MessageEvent<OffscreenCanvas | ParticleFrame>) => {
  if (data instanceof OffscreenCanvas) {
    if (!data.getContext("2d")) throw new Error("Offscreen 2D unavailable");
    draw = createRenderer(data);
    return;
  }
  draw(data);
  self.postMessage(null);
};
