"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { manifesto, profile } from "@/lib/data";
import { toRoman } from "@/lib/roman";
import { clamp } from "@/lib/loaded";

/**
 * Scroll-scrubbed manifesto: each word brightens as the paragraph moves up the viewport.
 * Highlighted phrases are "scholia" — footnoted marks whose note opens on hover/focus.
 */
export default function Manifesto() {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const words = Array.from(el.querySelectorAll<HTMLElement>(".w"));
    const marks = Array.from(el.querySelectorAll<HTMLElement>(".scholium"));
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = false;

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const r = el.getBoundingClientRect();
      const vh = innerHeight;
      const p = reduce ? 1 : clamp((vh * 0.88 - r.top) / (r.height + vh * 0.35), 0, 1);
      const lit = p * words.length * 1.05;
      words.forEach((w, i) => {
        w.style.opacity = String(0.16 + clamp(lit - i, 0, 1) * 0.84);
      });
      marks.forEach((m) => m.classList.toggle("lit", lit >= Number(m.dataset.last) + 1));
    };
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  // Build word spans with stable indices so marks know their last word.
  let idx = 0;
  let noteNo = 0;
  const words = (text: string) =>
    text.split(/(\s+)/).map((part, k) => {
      if (part === "" || /^\s+$/.test(part)) return part;
      idx++;
      return <span key={k} className="w">{part}</span>;
    });

  const nodes: ReactNode[] = manifesto.map((seg, i) => {
    if (typeof seg === "string") return <span key={i}>{words(seg)}</span>;
    noteNo++;
    const inner = words(seg.mark);
    const last = idx - 1;
    return (
      <span key={i} className="scholium" tabIndex={0} data-last={last} data-cursor="hover">
        <span className="scholium__text">{inner}</span>
        <sup className="scholium__num">{toRoman(noteNo).toLowerCase()}</sup>
        <span className="scholium__note" role="tooltip">
          <b>{toRoman(noteNo).toLowerCase()}.</b> {seg.note}
        </span>
      </span>
    );
  });

  return (
    <div className="manifesto">
      <span className="mono">Hello, world</span>
      <p ref={ref} className="manifesto__text">{nodes}</p>
      <p className="manifesto__sign reveal">
        — {profile.firstName} {profile.lastName}, <em>engineer &amp; builder</em>
        <svg viewBox="0 0 220 24" aria-hidden="true"><path d="M2 16 C 40 4, 80 22, 120 12 S 190 6, 218 14" /></svg>
      </p>
      <p className="manifesto__hint mono">Hover the gilded phrases for footnotes</p>
    </div>
  );
}
