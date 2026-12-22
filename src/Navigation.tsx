import { FeedbackSettings } from "./FeedbackSettings";
import { useState, useEffect, useLayoutEffect, useRef } from "react";
import {
  Pause,
  Play,
  Compass,
  UserRound,
  Boxes,
  GraduationCap,
  Plane,
  Mail,
  Cpu,
  Ellipsis,
  X,
  Target,
} from "lucide-react";

const sections = [
  { id: "home", name: "Home", icon: Compass },
  { id: "about", name: "About", icon: UserRound },
  { id: "skills", name: "Skills", icon: Cpu },
  { id: "projects", name: "Projects", icon: Boxes },
  { id: "education", name: "Education", icon: GraduationCap },
  { id: "experience", name: "NCC", icon: Plane },
  { id: "focus", name: "Focus", icon: Target },
  { id: "contact", name: "Contact", icon: Mail },
];
export function Header({
  paused,
  toggleParticles,
}: {
  paused: boolean;
  toggleParticles: () => void;
}) {
  const MotionIcon = paused ? Play : Pause;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const [compact, setCompact] = useState(false);
  const [atEnd, setAtEnd] = useState(false);
  const [inFooter, setInFooter] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const footer = document.querySelector(".site-footer");
    if (!footer) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (
          entry.isIntersecting &&
          header.current?.querySelector(".brand:focus")
        ) {
          toggle.current?.focus({ preventScroll: true });
        }
        setInFooter(entry.isIntersecting);
      },
      { rootMargin: "0px 0px -64px" },
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    const mast = header.current!;
    const links = mast.querySelector(".shortcuts")!;
    // Keep the full width measurable even while the pill is collapsed.
    function measure() {
      mast.style.setProperty(
        "--links",
        links.getBoundingClientRect().width + "px",
      );
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(links);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const items = sections.map((s) => document.getElementById(s.id)!);
    const academics = document.getElementById("education")!;
    let frame = 0;
    function schedule() {
      if (!frame) frame = requestAnimationFrame(sync);
    }
    function sync() {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const atBottom =
        y + innerHeight >= document.documentElement.scrollHeight - 2;
      let current = atBottom ? "contact" : "home";
      for (let i = items.length - 1; i > 0 && !atBottom; i--) {
        const el = items[i];
        const top = el.getBoundingClientRect().top;
        if (top > innerHeight * 0.35) continue;
        // Both columns share a scroll position on desktop.
        if (
          el.id === "experience" &&
          location.hash !== "#experience" &&
          Math.abs(top - academics.getBoundingClientRect().top) <= 1
        ) continue;
        current = el.id;
        break;
      }
      setActive(current);
      setScrolled(y > 4);
      const hero = items[0].getBoundingClientRect();
      const halfway = hero.top + hero.height / 2 <= 0;
      if (halfway && header.current?.querySelector(".shortcuts :focus")) {
        toggle.current?.focus({ preventScroll: true });
      }
      setCompact(halfway);
      setAtEnd(atBottom);
    }
    function outside(e: PointerEvent) {
      if (!header.current?.contains(e.target as Node)) setOpen(false);
    }
    sync();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", schedule);
    document.addEventListener("pointerdown", outside);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", schedule);
      document.removeEventListener("pointerdown", outside);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [open]);
  function link({ id, name, icon: Icon }: (typeof sections)[number]) {
    return (
      <a
        data-section={id}
        href={"#" + id}
        key={id}
        aria-label={name}
        aria-current={active === id ? "location" : undefined}
        onPointerEnter={(event) => {
          const item = event.currentTarget;
          const nav = item.parentElement!;
          if (
            event.pointerType !== "mouse" ||
            !nav.classList.contains("shortcuts")
          )
            return;
          nav.style.setProperty("--hover-x", item.offsetLeft + "px");
          nav.style.setProperty("--hover-width", item.offsetWidth + "px");
        }}
        onClick={() => setOpen(false)}
      >
        <Icon size={17} strokeWidth={2} aria-hidden />
        <span>{name}</span>
      </a>
    );
  }
  return (
    <header
      ref={header}
      className="mast"
      data-scrolled={scrolled}
      data-compact={compact}
      data-end={atEnd}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          setOpen(false);
      }}
    >
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <a
        className="brand"
        inert={inFooter}
        href="#home"
        aria-label="Ashish home"
        onClick={() => setOpen(false)}
      >
        <span aria-hidden />
      </a>
      <div className="mast-bar">
        <div className="shortcut-window">
          <nav className="shortcuts" aria-label="Main" inert={compact}>
            {sections
              .filter((s) => !["experience", "focus"].includes(s.id))
              .map(link)}
          </nav>
        </div>
        <button
          type="button"
          ref={toggle}
          aria-label="Toggle navigation"
          aria-controls="all-sections"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? (
            <X size={22} />
          ) : (
            <>
              <Ellipsis size={22} />
              <span className="menu-lines" aria-hidden />
            </>
          )}
        </button>
      </div>
      <nav hidden={!open} id="all-sections" aria-label="All sections">
        {sections.map(link)}
        <FeedbackSettings />
        <button type="button" className="motion-key" onClick={toggleParticles}>
          <MotionIcon size={17} aria-hidden />
          {paused ? "Play animations" : "Pause animations"}
        </button>
      </nav>
    </header>
  );
}
