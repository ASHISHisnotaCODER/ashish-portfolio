import { useEffect, useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  GitBranch,
  Lightbulb,
  Mail,
  RefreshCw,
  Shuffle,
} from "lucide-react";
import { profile } from "./data/content";
import { quotes, facts, socials } from "./data/footer";
import { Skyline } from "./Skyline";
import "./footer.css";

function useShuffle<T>(items: readonly T[]) {
  const [index, select] = useState(0);
  useEffect(() => {
    select(Math.floor(Math.random() * items.length));
  }, [items.length]);
  const next = () => {
    const offset = 1 + Math.floor(Math.random() * (items.length - 1));
    select((i) => (i + offset) % items.length);
  };
  return [items[index], next] as const;
}

export function Footer({ paused }: { paused: boolean }) {
  const [quote, anotherQuote] = useShuffle(quotes);
  const [fact, anotherFact] = useShuffle(facts);
  return (
    <footer className="site-footer" data-paused={paused}>
      <Skyline />
      <div className="footer-base">
        <div className="wrap">
          <div className="footer-grid">
            <div className="footer-social">
              <a href="#home" className="brand" aria-label="Ashish home">
                <span aria-hidden />
              </a>
              <p>
                {profile.role}
                <br />
                {profile.location}
              </p>
              <div>
                {socials.map(({ label, url, id }) => (
                  <a
                    className="footer-key"
                    href={url}
                    key={id}
                    aria-label={label}
                    title={id === "email" ? "Compose in Gmail" : undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {id === "github" ? (
                      <GitBranch aria-hidden size={20} />
                    ) : id === "email" ? (
                      <Mail aria-hidden size={19} />
                    ) : (
                      <b aria-hidden>{id === "linkedin" ? "in" : "𝕏"}</b>
                    )}
                  </a>
                ))}
              </div>
            </div>
            <div className="footer-quote">
              <div className="footer-caption">
                <span className="label">A thought to take away</span>
                <button
                  type="button"
                  aria-label="Show another quote"
                  onClick={anotherQuote}
                  className="footer-key"
                >
                  <Shuffle size={17} />
                </button>
              </div>
              <div aria-live="polite">
                <blockquote key={quote}>“{quote}”</blockquote>
              </div>
            </div>
            <aside
              className="footer-fact"
              aria-label="Electrical engineering facts"
            >
              <div className="footer-caption">
                <span className="label">
                  <Lightbulb size={17} /> Power facts
                </span>
                <button
                  type="button"
                  aria-label="Show another electrical engineering fact"
                  onClick={anotherFact}
                  className="footer-key"
                >
                  <RefreshCw size={16} />
                </button>
              </div>
              <div aria-live="polite">
                <p key={fact.text}>{fact.text}</p>
              </div>
              <a href={fact.url} target="_blank" rel="noopener noreferrer">
                {fact.source} <ArrowUpRight size={14} />
              </a>
            </aside>
          </div>
          <div className="footer-end">
            <small>
              © {new Date().getFullYear()} {profile.name}
            </small>
            <nav aria-label="Footer">
              <a href="#about">About</a>
              <a href="#projects">Projects</a>
              <a href={profile.resume.url} download={profile.resume.filename}>
                Résumé
              </a>
              <a href="#contact">Contact</a>
            </nav>
            <a href="#home">
              Back to top <ArrowUp size={16} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
