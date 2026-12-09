"use client";

import { useEffect, useRef, useState } from "react";
import { toRoman } from "@/lib/roman";

/**
 * A small sundial in the corner: the gnomon's shadow sweeps across the dial as you scroll,
 * telling the Roman hour (I at the top of the page, XII at the bottom). Click → back to dawn.
 * The shadow is a rotated element (compositor only); the label re-renders only when the hour changes.
 */
export default function Sundial() {
  const shadowRef = useRef<HTMLSpanElement>(null);
  const [hour, setHour] = useState(1);

  useEffect(() => {
    let raf = 0;
    const frame = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      if (shadowRef.current) shadowRef.current.style.transform = `rotate(${-80 + p * 160}deg)`;
      setHour(1 + Math.round(p * 11));
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(frame); };
    schedule();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <button
      type="button"
      className="sundial"
      onClick={() => scrollTo({ top: 0, behavior: "smooth" })}
      aria-label={`Hour ${hour} of 12 — back to top`}
      data-cursor="Top"
    >
      <span className="sundial__dial" aria-hidden="true">
        <svg viewBox="-50 -50 100 60">
          <path className="sundial__face" d="M-46 0 A46 46 0 0 1 46 0 Z" />
          {Array.from({ length: 13 }, (_, i) => {
            // rounded so server and client produce identical attribute strings
            const a = Math.PI + (i / 12) * Math.PI, r = i % 3 ? 40 : 44, f = (n: number) => Math.round(n * 100) / 100;
            return <line key={i} x1={f(Math.cos(a) * 12)} y1={f(Math.sin(a) * 12)} x2={f(Math.cos(a) * r)} y2={f(Math.sin(a) * r)} />;
          })}
          <text x="-38" y="-4">I</text>
          <text x="0" y="-34" textAnchor="middle">VI</text>
          <text x="34" y="-4">XII</text>
        </svg>
        <span ref={shadowRef} className="sundial__shadow" />
        <span className="sundial__gnomon" />
      </span>
      <span className="sundial__hour">Hora {toRoman(hour)}</span>
    </button>
  );
}
