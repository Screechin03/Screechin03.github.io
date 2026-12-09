"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { skills } from "@/lib/data";
import { toRoman } from "@/lib/roman";

const N = skills.length;
const R = 150; // radius of a 100% skill
const STEP = (Math.PI * 2) / N;
const angleOf = (i: number) => -Math.PI / 2 + i * STEP;
const pt = (i: number, r: number) => [Math.cos(angleOf(i)) * r, Math.sin(angleOf(i)) * r] as const;
const poly = (r: (i: number) => number) => skills.map((_, i) => pt(i, r(i)).map((v) => v.toFixed(2)).join(",")).join(" ");

function wedge(i: number, r: number) {
  const a0 = angleOf(i) - STEP / 2;
  const a1 = angleOf(i) + STEP / 2;
  const [x0, y0] = [Math.cos(a0) * r, Math.sin(a0) * r];
  const [x1, y1] = [Math.cos(a1) * r, Math.sin(a1) * r];
  return `M0,0 L${x0.toFixed(2)},${y0.toFixed(2)} A${r},${r} 0 0 1 ${x1.toFixed(2)},${y1.toFixed(2)} Z`;
}

/**
 * "Rota Artium" — a radar wheel you steer with the pointer: whichever sector the pointer
 * is in becomes the selected skill. Levels grow in on reveal and the selected vertex
 * springs outward. Auto-cycles while idle; click to pin a skill.
 */
export default function Rota() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const polyRef = useRef<SVGPolygonElement>(null);
  const dotRefs = useRef<(SVGCircleElement | null)[]>([]);
  const [selected, setSelected] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [inView, setInView] = useState(false);
  const pausedUntil = useRef(0);
  const sel = hover ?? selected;
  const selRef = useRef(sel);
  selRef.current = sel;
  const skill = skills[sel];

  // reveal + idle auto-cycle
  useEffect(() => {
    const el = wrapRef.current!;
    const io = new IntersectionObserver(([en]) => setInView(en.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const id = setInterval(() => {
      if (Date.now() < pausedUntil.current) return;
      setSelected((s) => (s + 1) % N);
    }, 3200);
    return () => clearInterval(id);
  }, [inView]);

  // spring-animated polygon (radii lerp toward targets every frame)
  useEffect(() => {
    const radii = skills.map(() => 0);
    let raf = 0;
    const frame = () => {
      skills.forEach((s, i) => {
        const target = inView ? (s.level / 100) * R + (i === selRef.current ? 14 : 0) : 0;
        radii[i] += (target - radii[i]) * 0.09;
      });
      polyRef.current?.setAttribute("points", poly((i) => radii[i]));
      dotRefs.current.forEach((d, i) => {
        if (!d) return;
        const [x, y] = pt(i, radii[i]);
        d.setAttribute("cx", x.toFixed(2));
        d.setAttribute("cy", y.toFixed(2));
      });
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [inView]);

  // pointer → sector + 3D tilt
  const onMove = (e: React.PointerEvent) => {
    const svg = svgRef.current!;
    const r = svg.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 560 - 280;
    const y = ((e.clientY - r.top) / r.height) * 480 - 240;
    const dist = Math.hypot(x, y);
    if (dist > 24 && dist < 230) {
      const a = Math.atan2(y, x) + Math.PI / 2;
      const i = ((Math.round(a / STEP) % N) + N) % N;
      setHover(i);
    }
    const wrap = wrapRef.current!;
    wrap.style.setProperty("--ry", `${(x / 230) * 10}deg`);
    wrap.style.setProperty("--rx", `${(-y / 230) * 10}deg`);
  };
  const onLeave = () => {
    setHover(null);
    wrapRef.current?.style.setProperty("--ry", "0deg");
    wrapRef.current?.style.setProperty("--rx", "0deg");
  };
  const pick = (i: number) => {
    setSelected(i);
    pausedUntil.current = Date.now() + 9000;
  };

  const filled = Math.round(skill.level / 5);

  return (
    <div className="rota">
      <div ref={wrapRef} className={`rota__wheel ${inView ? "in" : ""}`}>
        <svg
          ref={svgRef}
          viewBox="-280 -240 560 480"
          onPointerMove={onMove}
          onPointerLeave={onLeave}
          onClick={() => hover !== null && pick(hover)}
          data-cursor="drag:Steer"
          role="img"
          aria-label="Skills wheel"
        >
          <defs>
            <path id="rotaRing" d="M0,-212 a212,212 0 1,1 0,424 a212,212 0 1,1 0,-424" />
            <radialGradient id="rotaFill" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#d9b45a" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#b8892f" stopOpacity="0.2" />
            </radialGradient>
          </defs>

          <g className="rota__inscription">
            {/* SMIL rotation pivots exactly on the wheel centre (0,0) */}
            <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="70s" repeatCount="indefinite" />
            <text>
              <textPath href="#rotaRing" textLength="1325">
                ARS LONGA · VITA BREVIS · ARS LONGA · VITA BREVIS · ARS LONGA · VITA BREVIS ·
              </textPath>
            </text>
          </g>
          <circle r="196" className="rota__rim" />
          <circle r="188" className="rota__rim rota__rim--thin" />

          <path d={wedge(sel, 182)} className="rota__wedge" />

          {[0.25, 0.5, 0.75, 1].map((f) => (
            <polygon key={f} points={poly(() => R * f)} className="rota__grid" />
          ))}
          {skills.map((_, i) => {
            const [x, y] = pt(i, R);
            return <line key={i} x1="0" y1="0" x2={x} y2={y} className="rota__axis" />;
          })}

          <polygon ref={polyRef} points={poly(() => 0)} className="rota__shape" />
          {skills.map((s, i) => (
            <circle
              key={s.name}
              ref={(el) => { dotRefs.current[i] = el; }}
              r={i === sel ? 7 : 4}
              className={`rota__dot ${i === sel ? "on" : ""}`}
            />
          ))}

          {skills.map((s, i) => {
            const [x, y] = pt(i, R + 22);
            const cos = Math.cos(angleOf(i));
            const anchor = Math.abs(cos) < 0.2 ? "middle" : cos > 0 ? "start" : "end";
            return (
              <text
                key={s.name}
                x={x}
                y={y}
                textAnchor={anchor}
                dominantBaseline="middle"
                className={`rota__label ${i === sel ? "on" : ""}`}
              >
                {s.name}
              </text>
            );
          })}
          <circle r="5" className="rota__hub" />
        </svg>
      </div>

      <div className="rota__panel">
        <div className="rota__detail" key={sel}>
          <span className="mono">Skill {toRoman(sel + 1)} · {skill.latin}</span>
          <h3>{skill.name}</h3>
          <div className="rota__level">
            <span className="rota__numeral">{skill.level}</span>
            <span className="rota__of">/ 100</span>
          </div>
          <div className="tesserae" aria-label={`${skill.level} out of 100`}>
            {Array.from({ length: 20 }, (_, k) => (
              <i key={k} className={k < filled ? "on" : ""} style={{ "--k": k } as CSSProperties} />
            ))}
          </div>
          <p className="rota__note">{skill.note}</p>
          <p className="rota__years">
            {skill.years}+ {skill.years === 1 ? "year" : "years"} of hands-on experience
          </p>
          <div className="rota__tools">
            {skill.tools.map((t) => <span key={t}>{t}</span>)}
          </div>
        </div>

        <div className="rota__index" role="tablist" aria-label="Skills">
          {skills.map((s, i) => (
            <button
              key={s.name}
              type="button"
              role="tab"
              aria-selected={i === sel}
              className={i === sel ? "on" : ""}
              onClick={() => pick(i)}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              <span>{toRoman(i + 1)}</span> {s.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
