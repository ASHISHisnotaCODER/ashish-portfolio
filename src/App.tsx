import { Footer } from "./Footer";
import { useState } from "react";
import { Current } from "./Current";
import { Education, Internship, Skills } from "./Academics";
import { Preview } from "./miniatures/Preview";
import { Hero } from "./Masthead";
import { Header } from "./Navigation";
import "./circuit.css";
import { About } from "./about/About";

import { ArrowUpRight, Plus, ExternalLink } from "lucide-react";
import { InternshipFocus } from "./InternshipFocus";
import { profile as p, projects } from "./data/content";
import { Contact } from "./Contact";
import "./style.css";
function Projects() {
  return (
    <section id="projects" className="block-section wrap">
      <div className="label">04 / Projects</div>
      <h2>Selected work.</h2>
      <div className="project-grid grid md:grid-cols-2 xl:grid-cols-6 gap-5 items-start">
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
      <main id="main">
        <Hero paused={paused} />
        <Current paused={paused} />
        <About />
        <Skills />
        <Projects />
        <Education />
        <Internship />
        <InternshipFocus />
        <Contact />
      </main>
      <Footer paused={paused} />
    </>
  );
}
