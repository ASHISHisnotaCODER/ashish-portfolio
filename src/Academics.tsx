import { type CSSProperties, useState } from "react";
import { Preview } from "./miniatures/Preview";
import { categories, education, cadet } from "./data/academics";
import { internship, profile } from "./data/content";
import { useNear } from "./useNear";
import "./academics.css";

export function Skills() {
  const [bank, near] = useNear<HTMLDivElement>();
  const [filter, choose] = useState("All");
  return (
    <section
      id="skills"
      className="wrap block-section"
      aria-labelledby="skills-title"
    >
      <div className="label">03 / Skills</div>
      <h2 id="skills-title">What I work with.</h2>
      <div role="group" aria-label="Filter skills" className="category-filter">
        {["All", ...categories.map((c) => c.name)].map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={filter === name}
            aria-controls="skill-list"
            onClick={() => choose(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <div id="skill-list" className="skill-bank" ref={bank}>
        {categories
          .filter((c) => filter === "All" || c.name === filter)
          .map((category) => (
            <div className="discipline" key={category.name}>
              <h3>{category.name}</h3>
              <ul>
                {category.skills.map(([name, id, color]) => (
                  <li
                    key={id}
                    style={{ "--skill-color": color } as CSSProperties}
                  >
                    <img
                      src={near ? "/skills/" + id + ".webp" : undefined}
                      loading="lazy"
                      decoding="async"
                      width="160"
                      height="160"
                      alt=""
                    />
                    <span>{name}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
      </div>
    </section>
  );
}

export function Education() {
  return (
    <div className="wrap block-section formation">
      <section id="education" aria-labelledby="education-title">
        <div className="label">05 / Academics</div>
        <h2 id="education-title">Education.</h2>
        <ol className="academic-path">
          {education.map((e) => (
            <li key={e.school}>
              <div className="label">{e.period}</div>
              <h3>{e.program}</h3>
              <p>{e.school}</p>
              <small>{e.description}</small>
              <div className="mark">
                <strong>
                  {e.score}
                  <span>{e.unit === "%" ? "%" : " GPA"}</span>
                </strong>
                <small>{e.caption}</small>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section id="experience" aria-labelledby="cadet-title">
        <div className="label">06 / National Cadet Corps</div>
        <h2 id="cadet-title">{profile.ncc}.</h2>
        <figure>
          <Preview id="airfield" title={cadet.scene} />
          <figcaption>{cadet.scene}</figcaption>
        </figure>
        <div className="label">{cadet.period}</div>
        <h3>{cadet.unit}</h3>
        <p>{cadet.description}</p>
        <p className="mt-2">{cadet.training}</p>
      </section>
    </div>
  );
}

export function Internship() {
  return (
    <section
      id="internship"
      className="wrap block-section formation"
      aria-labelledby="internship-title"
    >
      <div className="pr-[var(--gutter)]">
        <div className="label">{internship.period}</div>
        <h2 id="internship-title">Internship experience.</h2>
        <div className="internship-employer">
          <img src="/wbsedcl.svg" loading="lazy" alt="" width="128" height="112" />
          <div>
            <h3>{internship.role}</h3>
            <p>{internship.company}</p>
            <p className="mt-2">{internship.location}</p>
          </div>
        </div>
      </div>
      <ul className="list-disc self-center space-y-3 pl-5 marker:text-lime">
        {internship.activities.map((activity) => (
          <li key={activity}>
            <p>{activity}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
