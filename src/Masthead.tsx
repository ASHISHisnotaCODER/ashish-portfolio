import { useEffect, useRef } from "react";
import {
  ArrowUpRight,
  ArrowDown,
  Download,
  Mail,
  GraduationCap,
  Cpu,
} from "lucide-react";
import { profile as p, projects } from "./data/content";
import { Circuit } from "./Circuit";
const facets = [
  "0,0 104,0 23,288",
  "0,330 0,214 151,253",
  "58,65 127,184 46,210",
  "225,0 289,162 175,155",
  "330,59 493,35 414,0",
  "358,32 332,101 468,131",
  "538,0 637,0 506,76",
  "764,0 886,55 971,0",
  "1108,0 1250,0 1196,182",
  "1074,97 1231,196 1119,257",
  "968,144 1079,248 935,285",
  "1013,230 908,316 1023,356",
  "1260,251 1130,299 1220,421",
  "858,346 939,466 980,393",
  "1050,391 1300,477 1137,515",
  "0,529 159,441 75,644",
  "73,473 207,410 183,511",
  "396,385 531,456 358,497",
  "834,631 911,523 1106,640",
  "246,712 180,648 314,602",
];
export function Hero({ paused }: { paused: boolean }) {
  const cover = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = cover.current!;
    const motion = matchMedia(
      "(hover: hover) and (prefers-reduced-motion: no-preference) and (min-width: 741px)",
    );
    let frame = 0;
    let previous: HTMLElement | null = null;
    function clearTilt() {
      previous?.style.removeProperty("--pitch");
      previous?.style.removeProperty("--yaw");
      previous = null;
    }
    function reset() {
      cancelAnimationFrame(frame);
      clearTilt();
      node.style.removeProperty("--dx");
      node.style.removeProperty("--dy");
    }
    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !motion.matches) return;
      const { clientX, clientY, target } = event;
      const card =
        target instanceof Element ? target.closest<HTMLElement>(".fact") : null;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = node.getBoundingClientRect();
        const tile = card?.getBoundingClientRect();
        node.style.setProperty(
          "--dx",
          String((clientX - rect.left) / rect.width - 0.5),
        );
        node.style.setProperty(
          "--dy",
          String((clientY - rect.top) / rect.height - 0.5),
        );
        if (card !== previous) clearTilt();
        if (card && tile) {
          card.style.setProperty(
            "--yaw",
            ((clientX - tile.left) / tile.width - 0.5) * 16 + "deg",
          );
          card.style.setProperty(
            "--pitch",
            (0.5 - (clientY - tile.top) / tile.height) * 16 + "deg",
          );
          previous = card;
        }
      });
    }
    if (paused) return;
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerleave", reset);
    motion.addEventListener("change", reset);
    return () => {
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerleave", reset);
      motion.removeEventListener("change", reset);
      reset();
    };
  }, [paused]);
  return (
    <section id="home" className="cover-frame" data-paused={paused}>
      <div className="cover" ref={cover}>
        <svg
          className="facets"
          viewBox="0 0 1260 710"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {facets.map((points, i) => (
            <polygon
              points={points}
              key={i}
              fill={i % 4 === 0 ? "#526700" : "white"}
              opacity={0.06 + (i % 5) * 0.027}
            />
          ))}
        </svg>
        <Circuit />
        <div className="cover-photo">
          <img
            src="/ashish-hero.webp"
            width="1180"
            height="1333"
            alt="Ashish"
            fetchPriority="high"
          />
        </div>
        <div className="cover-copy">
          <h1>
            <span>
              Hi, I’m <strong>{p.name}</strong>
            </span>
            {p.role.split(" ").map((word) => (
              <em key={word}>{word} </em>
            ))}
          </h1>
          <div className="cover-actions">
            <p>{p.availability}</p>
            <div>
              <a href="#projects">
                View Projects <ArrowUpRight size={18} />
              </a>
              <a
                href={p.resume.url}
                download={p.resume.filename}
                aria-label="Download Resume"
                title="Download Resume"
              >
                <Download size={19} />
              </a>
            </div>
          </div>
        </div>
        <a className="tile-black fact" href="#education" title="View education">
          <GraduationCap />
          <ArrowUpRight />
          <strong>{p.period.slice(-4)}</strong>
          <small>NSEC · B.Tech</small>
        </a>
        <a className="tile-white fact" href="#projects">
          <Cpu />
          <ArrowUpRight />
          <strong>{String(projects.length).padStart(2, "0")}</strong>
          <small>Projects</small>
        </a>
        <div className="cover-links">
          <a href={p.github}>GitHub</a>
          <a href={p.linkedin}>LinkedIn</a>
          <a
            href={p.gmailCompose}
            aria-label="Email Ashish"
            title="Compose in Gmail"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Mail size={18} />
          </a>
        </div>
        <a className="down" href="#about" aria-label="Scroll to About">
          <ArrowDown size={21} />
        </a>
        <div className="cover-tags">
          {[
            "Python",
            "Machine Learning",
            "Embedded Systems",
            "NCC Air Wing",
          ].map((s, i) => (
            <a key={s} href={i === 3 ? "#experience" : "#skills"}>
              {s}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
