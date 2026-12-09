"use client";

import { useState, type CSSProperties } from "react";
import { triad } from "@/lib/data";
import { toRoman } from "@/lib/roman";

const ICONS: Record<string, string> = {
  // drafting compass
  compass: "M32 4v8 M32 12 18 58 M32 12l14 46 M23 42h18 M28 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0",
  // ionic column
  column: "M14 10h36 M16 10c-6 0-6 8 0 8 M48 10c6 0 6 8 0 8 M18 16h28 M22 16v36 M29 16v36 M35 16v36 M42 16v36 M17 52h30 M12 58h40",
  // eight-point rosette
  star: "M32 6l5 19 19-5-14 13 14 13-19-5-5 19-5-19-19 5 14-13L8 20l19 5z",
};

/** Horizontal accordion of Vitruvius' three principles; the open pillar fills with colour. */
export default function Triad() {
  const [open, setOpen] = useState(0);

  return (
    <div className="triad">
      <div className="triad__intro reveal">
        <span className="mono">How I work</span>
        <h3>
          Three <em className="serif">principles</em>
        </h3>
        <p>
          Every Roman building had to be useful, sturdy and beautiful. Two thousand years later, so does every
          interface I make.
        </p>
      </div>

      <div className="triad__panels" role="tablist" aria-label="Design principles">
        {triad.map((t, i) => (
          <button
            key={t.latin}
            type="button"
            role="tab"
            aria-selected={open === i}
            className={`pillar ${open === i ? "open" : ""}`}
            style={{ "--tone": t.tone } as CSSProperties}
            onMouseEnter={() => setOpen(i)}
            onFocus={() => setOpen(i)}
            onClick={() => setOpen(i)}
          >
            <span className="pillar__num">{toRoman(i + 1)}</span>
            <svg className="pillar__icon" viewBox="0 0 64 64" aria-hidden="true">
              <path d={ICONS[t.icon]} pathLength={1} />
            </svg>
            <span className="pillar__title">
              <span className="pillar__latin">{t.english}</span>
              <span className="pillar__en serif">{t.latin}</span>
            </span>
            <span className="pillar__body">
              <span className="pillar__text">{t.body}</span>
              <span className="pillar__tags">
                {t.tags.map((g) => <span key={g}>{g}</span>)}
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
