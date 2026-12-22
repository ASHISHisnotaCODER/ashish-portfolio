import { useState } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Zap,
  GraduationCap,
  Cpu,
  Plane,
  Sun,
  MapPin,
} from "lucide-react";
import { profile, stations } from "../data/content";
import { Landscape } from "../Landscape";
import { useNear } from "../useNear";
import "./about.css";

const paths = [
  "M450 300 357 244 357 216 215 133",
  "M450 300 543 244 543 216 685 133",
  "M450 300 370 348 316 348 215 411",
  "M450 300 530 348 584 348 685 411",
];
const icons = [GraduationCap, Cpu, Plane, Sun];
export function About() {
  const [person, near] = useNear<HTMLDivElement>();
  const [active, select] = useState(0),
    [hover, highlight] = useState(-1);
  const current = stations[active],
    Icon = icons[active];
  return (
    <section
      className="wrap block-section"
      id="about"
      aria-labelledby="about-heading"
    >
      <div className="label">02 / About</div>
      <div className="about-top">
        <h2 id="about-heading">
          Get to know me<span className="text-lime">.</span>
        </h2>
        <span>
          <MapPin size={16} />
          {profile.location}
        </span>
      </div>
      <div className="network">
        <div className="schematic">
          <div className="map-heading">
            <span>
              <Zap size={16} />
              Profile grid
            </span>
            <span>Select a station</span>
          </div>
          <div className="network-map">
            <svg
              aria-hidden="true"
              viewBox="0 0 900 600"
              className="connections"
            >
              <defs>
                <pattern
                  id="lines"
                  width="120"
                  height="72"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M0 0L120 72M120 0L0 72"
                    stroke="#acdac8"
                    strokeOpacity=".09"
                    fill="none"
                  />
                </pattern>
              </defs>
              <rect width="900" height="600" fill="url(#lines)" />
              {paths.map((d, i) => (
                <g
                  key={i}
                  className={
                    active === i ? "powered" : hover === i ? "pending" : ""
                  }
                >
                  <path d={d} />
                  {active === i && (
                    <path key={active} className="surge" d={d} />
                  )}
                </g>
              ))}
            </svg>
            <Landscape active={active} hover={hover} />
            <button
              type="button"
              className="hub"
              aria-label="Switch power to the next station"
              title="Switch to the next station"
              aria-controls="station-detail"
              onClick={() => select((active + 1) % stations.length)}
            >
              <Zap fill="currentColor" />
            </button>
            <div role="group" aria-label="Profile stations">
              {stations.map((s, i) => (
                <button
                  type="button"
                  key={s.label}
                  className="station"
                  aria-pressed={active === i}
                  aria-controls="station-detail"
                  onClick={() => select(i)}
                  onPointerEnter={() => highlight(i)}
                  onPointerLeave={() => highlight(-1)}
                  onFocus={() => highlight(i)}
                  onBlur={() => highlight(-1)}
                >
                  <span>
                    <b>0{i + 1}</b>
                    {s.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="inspector">
          <div className="person" ref={person}>
            <img loading="lazy" decoding="async" src={near ? "/ashish.png" : undefined} alt="" />
            <div>
              <strong>{profile.name}</strong>
              <small>{profile.role}</small>
            </div>
          </div>
          <div aria-live="polite" aria-atomic="true" id="station-detail">
            <div className="label">
              <Icon size={20} /> {current.tag}
            </div>
            <h3>{current.title}</h3>
            <p>{current.body}</p>
            <a href={current.href}>
              {current.link}
              <ArrowUpRight size={17} />
            </a>
          </div>
          <div className="switcher">
            <button
              type="button"
              aria-label="Previous station"
              onClick={() => select((active + 3) % 4)}
            >
              <ChevronLeft />
            </button>
            <div className="flex gap-2">
              {stations.map((s, i) => (
                <i key={s.label} className={i === active ? "lit" : ""} />
              ))}
            </div>
            <button
              type="button"
              aria-label="Next station"
              onClick={() => select((active + 1) % 4)}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
