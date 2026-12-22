import { Footer } from "./Footer";
import { useEffect, useRef, useState } from "react";
import { CursorGlow } from "./CursorGlow";
import { Current } from "./Current";
import { Education, Internship, Skills } from "./Academics";
import { Preview } from "./miniatures/Preview";
import { Hero } from "./Masthead";
import { Header } from "./Navigation";
import "./circuit.css";
import { About } from "./about/About";

import { ArrowUpRight, Plus, ExternalLink, ChevronLeft, ChevronRight } from "lucide-react";
import { InternshipFocus } from "./InternshipFocus";
import { profile as p, projects } from "./data/content";
import { Contact } from "./Contact";
import "./style.css";
function Projects({ paused }: { paused: boolean }) {
  const rail = useRef<HTMLDivElement>(null);
  const stride = useRef(0);
  const [range, setRange] = useState({ first: 1, last: 1 });
  useEffect(() => {
    const row = rail.current!;
    let frame = 0;
    function measure() {
      frame = 0;
      const step = stride.current;
      if (!step) return;
      const count = Math.min(projects.length, Math.round(row.clientWidth / step));
      const first = Math.min(projects.length - count + 1,
        Math.max(1, Math.round(row.scrollLeft / step) + 1));
      const last = first + count - 1;
      setRange((old) => old.first === first && old.last === last ? old : { first, last });
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure);
    }
    const resize = new ResizeObserver(() => {
      const first = row.querySelector("article");
      if (!first) return;
      stride.current = first.offsetWidth + parseFloat(getComputedStyle(row).columnGap);
      schedule();
    });
    resize.observe(row);
    row.addEventListener("scroll", schedule);
    return () => {
      resize.disconnect();
      row.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);
  function slide(direction: number) {
    const row = rail.current!;
    const step = stride.current;
    if (!step) return;
    row.scrollTo({ left: (Math.round(row.scrollLeft / step) + direction) * step });
  }
  return (
    <section id="projects" className="block-section wrap" data-paused={paused}>
      <div className="label">04 / Projects</div>
      <div className="project-heading">
        <h2 id="projects-title">Selected work.</h2>
        <div className="project-controls">
          <span role="status" aria-atomic="true">
            <b>{range.first === range.last ? range.first : `${range.first}–${range.last}`}</b> / {projects.length}
          </span>
          <button type="button" aria-label="Previous project" aria-controls="project-row"
            disabled={range.first === 1} onClick={() => slide(-1)}>
            <ChevronLeft size={20} />
          </button>
          <button type="button" aria-label="Next project" aria-controls="project-row"
            disabled={range.last === projects.length} onClick={() => slide(1)}>
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
      <div className="project-stage">
        <div className="project-controls project-sides">
          <button type="button" aria-label="Scroll projects left" aria-controls="project-row"
            disabled={range.first === 1} onClick={() => slide(-1)}>
            <ChevronLeft size={22} />
          </button>
          <button type="button" aria-label="Scroll projects right" aria-controls="project-row"
            disabled={range.last === projects.length} onClick={() => slide(1)}>
            <ChevronRight size={22} />
          </button>
        </div>
      <div className="project-grid" id="project-row" ref={rail}
        role="region" aria-labelledby="projects-title" tabIndex={0}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            slide(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}>
        {projects.map((item, i) => {
          return (
            <article
              key={item.title}
              onPointerMove={(e) => {
                if (e.pointerType !== "mouse") return;
                const el = e.currentTarget,
                  r = el.getBoundingClientRect();
                el.style.setProperty(
                  "--x",
                  (e.clientX - r.left) / r.width - 0.5 + "",
                );
                el.style.setProperty(
                  "--y",
                  (e.clientY - r.top) / r.height - 0.5 + "",
                );
              }}
            >
              <Preview id={item.model} index={i} title={item.title} />
              <div className="p-6">
                <p className="text-xs mb-3">{item.stack}</p>
                <h3>{item.title}</h3>
                <details>
                  <summary className="mt-6 flex items-center justify-between text-lime text-sm">
                    Case study
                    <Plus size={18} />
                  </summary>
                  {Object.entries(item)
                    .filter(
                      ([k, v]) =>
                        [
                          "problem",
                          "approach",
                          "result",
                          "date",
                          "metric",
                        ].includes(k) && v !== "TODO",
                    )
                    .map(([k, v]) => (
                      <div key={k} className="mt-4">
                        <strong className="capitalize">{k}</strong>
                        <p className="text-sm">{v}</p>
                      </div>
                    ))}
                </details>
                <div className="project-links">
                  <a
                    href={item.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.title + " live demo"}
                  >
                    Live Demo <ExternalLink size={15} />
                  </a>
                  <a
                    href={p.github + "/" + item.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.title + " on GitHub"}
                  >
                    GitHub <ArrowUpRight size={17} />
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      </div>
    </section>
  );
}
export default function App() {
  const [paused, setPaused] = useState(false);
  return (
    <>
      <Header
        paused={paused}
        toggleParticles={() => setPaused((value) => !value)}
      />
      <CursorGlow paused={paused} />
      <main id="main">
        <Hero paused={paused} />
        <Current paused={paused} />
        <About />
        <Skills />
        <Projects paused={paused} />
        <Education />
        <Internship />
        <InternshipFocus />
        <Contact />
      </main>
      <Footer paused={paused} />
    </>
  );
}
