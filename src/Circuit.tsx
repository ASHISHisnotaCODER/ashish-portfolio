import { useEffect, useRef } from "react";
export function Circuit() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current!;
    const visible = matchMedia("(min-width: 761px) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    let previous = -1;
    function schedule() {
      if (!frame && visible.matches && (previous !== 1 || scrollY < innerHeight))
        frame = requestAnimationFrame(update);
    }
    function update() {
      frame = 0;
      previous = Math.min(scrollY / innerHeight, 1);
      node.style.setProperty("--scroll", String(previous));
    }
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    visible.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      visible.removeEventListener("change", schedule);
    };
  }, []);
  return (
    <div aria-hidden="true" className="circuit" ref={ref}>
      <div>
        {[1, -1].map((n) => (
          <svg key={n} viewBox="0 0 560 250" style={{ scale: n + " 1" }}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <g
                key={i}
                transform={"translate(" + -i * 24 + " " + i * 18 + ")"}
              >
                <path
                  d="M-40 18H270L365 113H460"
                  stroke="currentColor"
                  fill="none"
                />
                <circle cx="460" cy="113" r="4" fill="currentColor" />
              </g>
            ))}
          </svg>
        ))}
      </div>
    </div>
  );
}
