import { useEffect, useState } from "react";
import { Rotate3D } from "lucide-react";
import type { Key, renderer } from "./render";
import { useNear } from "../useNear";
import "./preview.css";

type Engine = ReturnType<typeof renderer>;
let engine: Engine | undefined, host: HTMLButtonElement | undefined;
let frame = 0,
  idle = 0,
  request = 0,
  yaw = 0,
  lift = 0;
let unavailable = false;
function release() {
  request++;
  cancelAnimationFrame(frame);
  engine?.canvas.remove();
  host = undefined;
  clearTimeout(idle);
  idle = window.setTimeout(() => {
    engine?.canvas.removeEventListener("webglcontextlost", fail);
    engine?.dispose();
    engine = undefined;
  }, 15000);
}
function fail() {
  unavailable = true;
  release();
  window.dispatchEvent(new Event("miniatures-unavailable"));
}

async function animate(
  el: HTMLButtonElement,
  id: Key,
  angle: number,
  pitch: number,
  spin = false,
) {
  if (unavailable || !el.isConnected) return;
  if (el !== host) {
    release();
    host = el;
    yaw = lift = 0;
  }
  clearTimeout(idle);
  const version = ++request;
  try {
    if (!engine) {
      const module = await import("./render");
      if (version !== request || !el.isConnected) return;
      engine = module.renderer();
      engine.canvas.addEventListener("webglcontextlost", fail, { once: true });
    }
    const r = engine;
    const attached = r.canvas.parentNode === el;
    if (!attached) {
      r.resize(
        Math.ceil(el.clientHeight * Math.min(1.6, window.devicePixelRatio)),
      );
      el.append(r.canvas);
    }
    cancelAnimationFrame(frame);
    const start = performance.now(),
      from = yaw,
      fromPitch = lift;
    function tick(now: number) {
      if (version !== request) return;
      const t = Math.min(1, Math.max(0, (now - start) / (spin ? 1650 : 220)));
      const step = spin ? (1 - Math.cos(t * Math.PI)) / 2 : 1 - (1 - t) ** 3;
      yaw = from + (angle - from) * step;
      lift = fromPitch + (pitch - fromPitch) * step;
      r.draw(id, yaw, lift);
      if (t < 1) frame = requestAnimationFrame(tick);
      else if (spin) release();
    }
    // An attached preview already displays the starting pose.
    if (attached) frame = requestAnimationFrame(tick);
    else tick(start);
  } catch {
    fail();
  }
}

export function Preview({
  id,
  index,
  title,
}: {
  id: Key;
  index?: number;
  title: string;
}) {
  const [poster, near] = useNear<HTMLImageElement>();
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    if (!near) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    function check() {
      const ok =
        !media.matches &&
        !unavailable &&
        !nav.connection?.saveData &&
        (nav.deviceMemory ?? 8) > 2 &&
        (nav.hardwareConcurrency ?? 4) > 2 &&
        !!window.WebGL2RenderingContext;
      if (!ok && host) release();
      setEnabled(ok);
    }
    check();
    media.addEventListener("change", check);
    window.addEventListener("miniatures-unavailable", check);
    return () => {
      media.removeEventListener("change", check);
      window.removeEventListener("miniatures-unavailable", check);
      if (host?.dataset.model === id) release();
    };
  }, [id, near]);
  const content = (
    <>
      {index !== undefined && <span className="label">0{index + 1}</span>}
      <img
        ref={poster}
        decoding="async"
        loading="lazy"
        width="1024"
        height="640"
        alt={
          id === "airfield"
            ? "An Air Wing cadet and the Indian flag beside a runway, with a high-wing aircraft flying overhead."
            : ""
        }
        src={near ? "/miniatures/" + id + ".webp" : undefined}
      />
    </>
  );
  if (!enabled)
    return (
      <div className="preview" data-model={id}>
        {content}
      </div>
    );
  return (
    <button
      className="preview"
      data-model={id}
      type="button"
      aria-label={`Rotate 3D model for ${title}`}
      title="Click or tap to spin · Arrow keys to rotate"
      onClick={(e) => {
        const el = e.currentTarget;
        el.dataset.spin = "yes";
        void animate(el, id, Math.PI * 2, 0, true);
      }}
      onPointerMove={(e) => {
        if (e.pointerType === "touch") return;
        const el = e.currentTarget;
        if (el.dataset.spin === "yes" && el === host) return;
        delete el.dataset.spin;
        const rect = el.getBoundingClientRect();
        void animate(
          el,
          id,
          ((e.clientX - rect.left) / rect.width - 0.5) * 1.65,
          (0.5 - (e.clientY - rect.top) / rect.height) * 0.6,
        );
      }}
      onPointerLeave={(e) => {
        if (
          e.pointerType !== "touch" &&
          host === e.currentTarget &&
          !host.dataset.spin
        )
          release();
      }}
      onBlur={(e) => {
        if (host === e.currentTarget) release();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          release();
          return;
        }
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          delete e.currentTarget.dataset.spin;
          void animate(
            e.currentTarget,
            id,
            (host === e.currentTarget ? yaw : 0) +
              (e.key === "ArrowLeft" ? -0.5 : 0.5),
            0,
          );
        }
      }}
    >
      {content}
      <Rotate3D aria-hidden size={20} />
    </button>
  );
}
