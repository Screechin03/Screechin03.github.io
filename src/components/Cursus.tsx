"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import SplitText from "./SplitText";
import Laurel from "./Laurel";
import { cursus } from "@/lib/data";
import { toRoman } from "@/lib/roman";
import { clamp } from "@/lib/loaded";

const n = cursus.length;
const period = (s: number, e: number | null) => (s === e ? `${s}` : `${s} — ${e ?? "Present"}`);

export default function Cursus() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const roadRef = useRef<HTMLSpanElement>(null);
  const shown = hover ?? active;
  const job = cursus[shown];

  // scroll → active office
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const el = sectionRef.current;
      if (el) {
        const r = el.getBoundingClientRect();
        const p = clamp(-r.top / (el.offsetHeight - innerHeight), 0, 1);
        if (roadRef.current) roadRef.current.style.transform = `scaleX(${p})`;
        setActive(Math.min(n - 1, Math.floor(p * n * 0.999 + 0.0001)));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // pointer → 3D tilt of the colonnade
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !matchMedia("(hover: hover)").matches) return;
    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      stage.style.setProperty("--ty", `${px * 14}deg`);
      stage.style.setProperty("--tx", `${-py * 8}deg`);
    };
    const onLeave = () => {
      stage.style.setProperty("--ty", "0deg");
      stage.style.setProperty("--tx", "0deg");
    };
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
    return () => {
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const goTo = (i: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const travel = el.offsetHeight - innerHeight;
    window.scrollTo({ top: el.offsetTop + ((i + 0.5) / n) * travel, behavior: "smooth" });
  };

  return (
    <section ref={sectionRef} className="cursus" id="experience" style={{ "--n": n } as CSSProperties}>
      <div className="cursus__sticky">
        <span className="cursus__bgyear" key={`y${shown}`} aria-hidden="true">{toRoman(job.start)}</span>

        <header className="cursus__head">
          <span className="mono">(III)</span>
          <h2 className="section__title">
            <SplitText text="Experience" /> <em className="serif">&amp; path</em>
          </h2>
          <p className="cursus__sub">Each column is a step in my career. Scroll to climb, or click a column.</p>
        </header>

        <div className="cursus__stage" ref={stageRef}>
          <div className="colonnade">
            {cursus.map((c, i) => (
              <button
                key={c.role}
                type="button"
                className={`column ${i <= active ? "raised" : ""} ${i === shown ? "active" : ""}`}
                style={{ "--h": `${40 + (i / (n - 1)) * 44}%`, "--i": i } as CSSProperties}
                onClick={() => goTo(i)}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                aria-label={`${c.role} at ${c.company}, ${c.start}–${c.end ?? "present"}`}
                data-cursor="Read"
              >
                <Laurel />
                <span className="column__office">{c.office}</span>
                <span className="column__capital" />
                <span className="column__echinus" />
                <span className="column__shaft">
                  <span className="column__year">{toRoman(c.start)}</span>
                </span>
                <span className="column__base" />
              </button>
            ))}
            <div className="stylobate" aria-hidden="true"><i /><i /><i /></div>
            {/* milestones sit directly under their own column, joined by a road that fills with scroll */}
            <div className="milestones" aria-hidden="true">
              <div className="milestones__road"><span ref={roadRef} /></div>
              {cursus.map((c, i) => (
                <button
                  key={c.role}
                  type="button"
                  tabIndex={-1}
                  className={`milestone ${i <= active ? "passed" : ""} ${i === shown ? "on" : ""}`}
                  onClick={() => goTo(i)}
                >
                  <b>{c.start}</b>
                  <small>{c.short}</small>
                </button>
              ))}
            </div>
          </div>

          <article className="tablet" aria-live="polite">
            <div className="tablet__inner" key={shown}>
              <span className="tablet__period" style={{ "--k": 0 } as CSSProperties}>{period(job.start, job.end)}</span>
              <span className="tablet__office" style={{ "--k": 1 } as CSSProperties}>{job.office} · {toRoman(shown + 1)} / {toRoman(n)}</span>
              <h3 style={{ "--k": 2 } as CSSProperties}>{job.role}</h3>
              <p className="tablet__co" style={{ "--k": 3 } as CSSProperties}>{job.company}</p>
              <p className="tablet__desc" style={{ "--k": 4 } as CSSProperties}>{job.description}</p>
              <ul className="tablet__list">
                {job.highlights.map((h, k) => (
                  <li key={h} style={{ "--k": 5 + k } as CSSProperties}>{h}</li>
                ))}
              </ul>
              <div className="tablet__tags" style={{ "--k": 8 } as CSSProperties}>
                {job.tags.map((t) => <span key={t}>{t}</span>)}
              </div>
            </div>
          </article>
        </div>

      </div>
    </section>
  );
}
