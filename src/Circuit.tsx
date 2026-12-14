import { useEffect, useRef } from "react";
export function Circuit() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current!;
    function update() {
      node.style.setProperty(
        "--scroll",
        String(Math.min(scrollY / innerHeight, 1)),
      );
    }
    update();
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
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
