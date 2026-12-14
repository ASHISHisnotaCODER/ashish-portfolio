import { memo, useEffect, useRef, useState } from "react";
import { Power } from "lucide-react";

function Turbine({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-2 0L-6 160H6L2 0Z" />
      <g className="rotor" style={{ animationDuration: 12 + size * 6 + "s" }}>
        {[0, 120, 240].map((a) => (
          <path
            key={a}
            transform={`rotate(${a})`}
            d="M-1 0Q-7 -14 -4 -32L1 -81Q3 -83 3 -67L3 -19L1 0Z"
          />
        ))}
        <circle r="5" />
      </g>
    </g>
  );
}

const Landscape = memo(function Landscape() {
  return (
    <svg
      className="grid-art"
      aria-hidden="true"
      viewBox="0 0 1440 360"
      preserveAspectRatio="xMidYMax slice"
    >
      <defs>
        <linearGradient id="horizon" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#14323c" stopOpacity="0" />
          <stop offset=".48" stopColor="#32615f" stopOpacity=".7" />
          <stop offset=".86" stopColor="#afca69" />
        </linearGradient>
        <radialGradient id="sunlight">
          <stop stopColor="#e6ff79" stopOpacity=".85" />
          <stop offset="1" stopColor="#c6ff3d" stopOpacity="0" />
        </radialGradient>
        <g id="pylon" fill="none" stroke="currentColor" strokeLinejoin="round">
          <path
            strokeWidth="5"
            d="M-62 285L-24 167 -12 96 -10 30 0 0 10 30 12 96 24 167 62 285M-53 259L0 214 53 259M-24 167H24"
          />
          <path
            strokeWidth="2.5"
            d="M-13 277L0 229 13 277M-49 244L34 196 -25 167 18 132 -12 96 11 63 -10 30H10L-11 63 12 96 -18 132 25 167 -34 196 49 244M-37 207H37M-18 132H18M-11 64H11M-14 96H14M-53 259L-22 244 -44 229 -12 214 -29 191 0 183 29 191 12 214 44 229 22 244 53 259"
          />
          {[38, 81, 124].map((y, i) => (
            <g key={y} transform={`translate(0 ${y}) scale(${1 + i * 0.14} 1)`}>
              <path
                strokeWidth="3"
                d="M-61 0H61L10 14H-10ZM-53 0L-10 -12M53 0L10 -12M-34 0L-22 10 -12 0 0 13 12 0 22 10 34 0"
              />
              {[-56, 56].map((x) => (
                <path
                  key={x}
                  strokeWidth="5"
                  strokeDasharray="2 1"
                  d={`M${x} 2v17`}
                />
              ))}
            </g>
          ))}
        </g>
        <g id="array">
          <path fill="#080f15" d="M-38 0h6v42h-6zm68 0h6v42h-6z" />
          <g
            transform="skewX(-28)"
            fill="#11212c"
            stroke="#426068"
            strokeWidth="1.4"
          >
            <rect x="-62" y="-32" width="124" height="40" />
            <path d="M-62 -12H62M-41 -32V8M-20 -32V8M0 -32V8M20 -32V8M41 -32V8" />
            <path stroke="#70928b" d="M-62 -32H62" />
          </g>
        </g>
      </defs>
      <path fill="url(#horizon)" d="M0 0H1440V340H0Z" />
      <g className="sky-far">
        <circle cx="812" cy="205" r="200" fill="url(#sunlight)" />
        <circle cx="812" cy="205" r="78" fill="#d9ec94" />
        <g fill="#305154">
          {Array.from({ length: 63 }, (_, i) => {
            const y = 194 + ((i * 37) % 85);
            return (
              <g key={i} transform={`translate(${i * 25 - 60} ${y})`}>
                <rect width={20 + (i % 4) * 8} height="132" />
                <path d="M4 0v-8h12v8ZM9 -8v-14h1v14Z" />
                <path
                  className="windows"
                  strokeDasharray="4 5"
                  strokeWidth="3"
                  d="M6 10v45M14 10v35"
                />
              </g>
            );
          })}
        </g>
        <g fill="#284b4d">
          <Turbine x={156} y={170} size={0.87} />
          <Turbine x={440} y={122} size={1.15} />
          <Turbine x={566} y={192} size={0.68} />
          <Turbine x={912} y={174} size={0.81} />
          <Turbine x={1326} y={130} size={1.2} />
        </g>
      </g>
      <g className="sky-mid">
        <path
          d="M-80 280Q180 207 453 276T900 255T1540 235V400H-80Z"
          fill="#193438"
        />
        <g color="#132b30">
          <use href="#pylon" transform="translate(247 142) scale(.53)" />
          <use href="#pylon" transform="translate(1159 112) scale(.65)" />
        </g>
        <g stroke="#10252b" fill="none" strokeWidth="1.65">
          {[0, 1, 2].flatMap((i) =>
            [-1, 1].map((s) => {
              const dx = s * (56 + 8 * i),
                y = 57 + 43 * i,
                cy = 42 + y,
                ly = 142 + 0.53 * y,
                ry = 112 + 0.65 * y;
              const d = `M-90 ${ly - 18}Q70 ${ly + 78} ${247 + 0.53 * dx} ${ly} Q465 ${ly + 84} ${720 + dx} ${cy} Q944 ${ry + 75} ${1159 + 0.65 * dx} ${ry} Q1320 ${ry + 74} 1540 ${ry - 20}`;
              return (
                <g key={i + ":" + s}>
                  <path d={d} />
                  {s === 1 && (
                    <path
                      className="pulse"
                      d={d}
                      style={{ animationDelay: -i * 1.75 + "s" }}
                    />
                  )}
                </g>
              );
            }),
          )}
        </g>
        <use href="#pylon" transform="translate(720 42)" color="#0b1b22" />
        <circle className="beacon" cx="720" cy="42" r="3" />
      </g>
      <g className="sky-near">
        <path
          fill="#0a141b"
          d="M-100 284Q160 264 420 295T920 290T1540 276V450H-100Z"
        />
        {[20, 150, 280, 410].map((x) => (
          <g key={x} transform={`translate(${x} 283)`} fill="#0a141b">
            <path d="M0 12V-35L60 -57V-35L122 -57V24ZM12 -34V-84H26V-39Z" />
            <path
              className="windows"
              strokeWidth="7"
              strokeDasharray="9 6"
              d="M9 -20h107"
            />
          </g>
        ))}
        {[853, 990, 1127, 1264, 1401].map((x, i) => (
          <use
            key={x}
            href="#array"
            transform={`translate(${x} ${293 - i * 5})`}
          />
        ))}
        <path
          d="M-100 315Q320 274 742 322Q1080 278 1540 309V450H-100Z"
          fill="#091219"
        />
      </g>
    </svg>
  );
});

export function Skyline() {
  const ref = useRef<HTMLDivElement>(null);
  const [on, toggle] = useState(true);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sky = ref.current!;
    const preload = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setReady(true);
        preload.disconnect();
      },
      { rootMargin: "600px 0px" },
    );
    preload.observe(sky);
    const observer = new IntersectionObserver(([entry]) => {
      sky.toggleAttribute("data-visible", entry.isIntersecting);
    });
    observer.observe(sky);
    return () => {
      preload.disconnect();
      observer.disconnect();
    };
  }, []);
  return (
    <div
      className="skyline"
      data-powered={on}
      ref={ref}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse")
          ref.current?.style.setProperty(
            "--pan",
            String(e.clientX / window.innerWidth - 0.5),
          );
      }}
      onPointerLeave={() => ref.current?.style.removeProperty("--pan")}
    >
      {ready && <Landscape />}
      <button
        type="button"
        aria-pressed={on}
        aria-label="Power the skyline"
        onClick={() => toggle(!on)}
      >
        <Power size={17} /> Grid {on ? "on" : "off"}
      </button>
    </div>
  );
}
