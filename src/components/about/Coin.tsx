"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Laurel from "../Laurel";
import { education, profile } from "@/lib/data";
import { toRoman } from "@/lib/roman";

const EDGE_LAYERS = 14;

/**
 * A 3D gold denarius used as the portrait. CSS 3D only: two faces + stacked edge layers
 * for thickness. Tilts toward the pointer with a moving specular glint; click to flip.
 */
export default function Coin() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current!;
    if (!matchMedia("(hover: hover)").matches) return;
    const onMove = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      wrap.style.setProperty("--ry", `${(px - 0.5) * 34}deg`);
      wrap.style.setProperty("--rx", `${(0.5 - py) * 28}deg`);
      wrap.style.setProperty("--gx", `${px * 100}%`);
      wrap.style.setProperty("--gy", `${py * 100}%`);
    };
    const onLeave = () => {
      wrap.style.setProperty("--ry", "0deg");
      wrap.style.setProperty("--rx", "0deg");
    };
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerleave", onLeave);
    return () => {
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const name = `${profile.firstName} ${profile.lastName}`.toUpperCase();

  return (
    <div className="coin-wrap" ref={wrapRef}>
      <button
        type="button"
        className={`coin ${flipped ? "is-flipped" : ""}`}
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        aria-label={flipped ? "Show the front of the coin" : "Flip the coin"}
        data-cursor="Flip"
      >
        {Array.from({ length: EDGE_LAYERS }, (_, i) => (
          <span key={i} className="coin__edge" style={{ "--z": `${i - (EDGE_LAYERS - 1) / 2}px` } as CSSProperties} />
        ))}

        {/* obverse */}
        <span className="coin__face coin__face--front">
          <svg viewBox="0 0 200 200" className="coin__ring" aria-hidden="true">
            <defs>
              <path id="coinRingF" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" />
            </defs>
            <text><textPath href="#coinRingF" textLength="495">{name} · ARCHITECTVS · ET · FABER · </textPath></text>
          </svg>
          <Laurel className="coin__laurel" />
          <span className="coin__initials">{profile.initials}</span>
          <span className="coin__dots" aria-hidden="true" />
          <span className="coin__glint" />
        </span>

        {/* reverse */}
        <span className="coin__face coin__face--back">
          <svg viewBox="0 0 200 200" className="coin__ring" aria-hidden="true">
            <defs>
              <path id="coinRingB" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" />
            </defs>
            <text><textPath href="#coinRingB" textLength="495">UTILITAS · FIRMITAS · VENUSTAS · MMXXVI · </textPath></text>
          </svg>
          <span className="coin__back">
            <span className="coin__big">{education.cgpa}</span>
            <span className="coin__small">CGPA · {education.school}</span>
            <span className="coin__rule" />
            <span className="coin__big coin__big--sm">{toRoman(education.gradYear)}</span>
            <span className="coin__small">class of {education.gradYear}</span>
          </span>
          <span className="coin__glint" />
        </span>
      </button>
      <p className="coin__hint mono">{flipped ? "Click to turn it back" : "Click to flip the coin"}</p>
    </div>
  );
}
