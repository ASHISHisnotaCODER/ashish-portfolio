import { useState } from "react";
import { ArrowUpRight, SquareActivity, Factory, Network } from "lucide-react";
import { focus } from "./data/content";
import "./focus.css";

type Field = (typeof focus.fields)[number];

// Normalized sketches for exploring an idea, never measured project data.
function Illustration({ field }: { field: Field }) {
  const [changed, setChanged] = useState(false);
  const pwm = field.id === "electronics";
  function curve(on: boolean) {
    if (pwm) {
      const high = on ? 72 : 24;
      return "M0 125" + `v-112h${high}v112h${96 - high}`.repeat(4);
    }
    return Array.from({ length: 97 }, (_, index) => {
      const t = index / 4;
      const peak = (hour: number, width: number) =>
        Math.exp(-(((t - hour) / width) ** 2));
      const value =
        field.id === "automation"
          ? 0.12 + 0.08 * peak(12, 4) + (on && t >= 9 && t < 17 ? 0.7 : 0)
          : 0.18 + 0.52 * peak(11, 4) + (on ? 0.75 : 0.29) * peak(19, 2.6);
      return (
        (index ? "L" : "M") + index * 4 + " " + (125 - 112 * value).toFixed(2)
      );
    }).join(" ");
  }
  const path = curve(changed);
  return (
    <div className="signal">
      <div className="label">Illustration · {field.chart}</div>
      <strong aria-live="polite">{field.states[Number(changed)]}</strong>
      <svg viewBox="-2 0 388 135" aria-hidden="true">
        <defs>
          <linearGradient id="trace-fill" x2="0" y2="1">
            <stop stopColor="currentColor" stopOpacity=".34" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          stroke="#beddff26"
          fill="none"
          d="M0 13H384M0 41H384M0 69H384M0 97H384M0 125H384M0 13V125M96 13V125M192 13V125M288 13V125M384 13V125"
        />
        {changed && (
          <path
            d={curve(false)}
            stroke="#eef4ff90"
            strokeDasharray="4 5"
            strokeWidth="2"
            fill="none"
          />
        )}
        <path d={path + " L384 125H0Z"} fill="url(#trace-fill)" />
        <path
          className="signal-line"
          key={String(changed)}
          d={path}
          pathLength={1}
          stroke="currentColor"
          strokeWidth="3"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
      <div className="hours" aria-hidden="true">
        {(pwm
          ? ["0", "1T", "2T", "3T", "4T"]
          : ["00h", "06h", "12h", "18h", "24h"]
        ).map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      {pwm && <p className="mt-3 text-xs">{field.note}</p>}
      <button
        type="button"
        role="switch"
        aria-checked={changed}
        onClick={() => setChanged(!changed)}
      >
        {field.control}
        <span />
      </button>
    </div>
  );
}

export function InternshipFocus() {
  const [selected, select] = useState(0);
  return (
    <section
      className="wrap block-section"
      id="focus"
      aria-labelledby="focus-heading"
    >
      <div className="label">07 / {focus.label}</div>
      <h2 id="focus-heading">{focus.heading}</h2>
      <p>{focus.intro}</p>
      <div className="focus-board">
        <div
          role="tablist"
          aria-label={focus.label}
          onKeyDown={(e) => {
            const count = focus.fields.length;
            const next = (
              {
                ArrowLeft: (selected + count - 1) % count,
                ArrowRight: (selected + 1) % count,
                Home: 0,
                End: count - 1,
              } as Record<string, number>
            )[e.key];
            if (typeof next !== "number") return;
            e.preventDefault();
            select(next);
            e.currentTarget.querySelectorAll("button")[next].focus();
          }}
        >
          {focus.fields.map((field, i) => {
            const Icon = [SquareActivity, Factory, Network][i];
            return (
              <button
                type="button"
                key={field.id}
                id={"tab-" + field.id}
                role="tab"
                tabIndex={selected === i ? 0 : -1}
                aria-selected={selected === i}
                aria-controls={"panel-" + field.id}
                onClick={() => select(i)}
              >
                <Icon size={22} aria-hidden />
                {field.name}
              </button>
            );
          })}
        </div>
        {focus.fields.map((field, i) => (
          <div
            key={field.id}
            id={"panel-" + field.id}
            role="tabpanel"
            aria-labelledby={"tab-" + field.id}
            hidden={selected !== i}
          >
            {selected === i && (
              <>
                <div className="focus-copy">
                  <h3>{field.question}</h3>
                  <p>{field.goal}</p>
                  <a
                    href={field.href}
                    target={field.href.startsWith("#") ? undefined : "_blank"}
                    rel="noopener noreferrer"
                  >
                    {field.link} <ArrowUpRight size={18} aria-hidden />
                  </a>
                </div>
                <Illustration field={field} />
              </>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
