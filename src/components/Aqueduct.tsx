"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A Roman aqueduct running down the right edge of the page, an arcade on its side.
 * Water fills the channel as you scroll (the head of the water sits ~65% down the
 * viewport) and at the contact section the channel bends in and pours into the fountain.
 *
 * Geometry is measured from the real layout (ResizeObserver), so it follows the page
 * as sections or the lazy-loaded fountain change height. Desktop/tablet only.
 */

type Geo = {
  x: number;
  w: number;
  h: number;
  channel: string;
  arcade: string;
  nodes: { y: number; label: string }[];
  spout: { x: number; y: number };
  basinY: number;
  samples: Float32Array; // y of the path at each 1/N of its length
};

const N = 400;
const LABELS = ["I", "II", "III", "IV", "V", "VI"];

export default function Aqueduct() {
  const rootRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<SVGPathElement>(null);
  const waterRef = useRef<SVGPathElement>(null);
  const flowRef = useRef<SVGPathElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);
  const [pouring, setPouring] = useState(false);

  // 1 · measure the layout and build the path
  useEffect(() => {
    const root = rootRef.current;
    const main = root?.parentElement;
    if (!root || !main) return;
    let raf = 0;

    const build = () => {
      raf = 0;
      if (innerWidth < 820) { setGeo(null); return; }
      const mainBox = main.getBoundingClientRect();
      const top = (el: Element) => el.getBoundingClientRect().top - mainBox.top;
      const w = main.clientWidth;
      const h = main.scrollHeight;
      const x = w - 26; // in the page margin

      const about = main.querySelector("#about");
      const startY = about ? top(about) - 40 : innerHeight;
      const target = main.querySelector(".trevi") ?? main.querySelector("#contact > :last-child");
      if (!target) return;
      const tb = target.getBoundingClientRect();
      const fy = tb.top - mainBox.top;
      // run straight down the margin and pour into the fountain's top-right corner
      // (never crossing the header: no horizontal leg)
      const bendY = fy - 46;
      const spout = { x: x - 30, y: fy - 14 };

      const channel = `M ${x} ${startY} V ${bendY} Q ${x} ${spout.y} ${spout.x} ${spout.y}`;

      // arcade on its side: piers and arches between them, outside the channel
      let arcade = "";
      const step = 150;
      for (let y = startY + 30; y + step < bendY; y += step) {
        arcade += `M ${x + 6} ${y} H ${x + 18} `;
        arcade += `M ${x + 18} ${y + 14} A 10 ${(step - 14) / 2} 0 0 0 ${x + 18} ${y + step} `;
      }

      const nodes = ["#about", "#experience", "#skills", "#work", "#contact"]
        .map((sel, i) => {
          const el = main.querySelector(sel);
          return el ? { y: Math.max(startY + 10, top(el) + 40), label: LABELS[i + 1] } : null;
        })
        .filter((n): n is { y: number; label: string } => !!n && n.y < bendY);

      // sample y along the path so scroll position → length is a lookup
      const m = measureRef.current;
      if (!m) return;
      m.setAttribute("d", channel);
      const L = m.getTotalLength();
      const samples = new Float32Array(N + 1);
      for (let i = 0; i <= N; i++) samples[i] = m.getPointAtLength((L * i) / N).y;

      setGeo({ x, w, h, channel, arcade, nodes, spout, basinY: fy + 96, samples });
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(build); };

    schedule();
    const ro = new ResizeObserver(schedule);
    ro.observe(main);
    const contact = main.querySelector("#contact");
    if (contact) ro.observe(contact);
    // the fountain is lazy-loaded: rebuild once it mounts
    const mo = new MutationObserver(() => { if (main.querySelector(".trevi")) { schedule(); mo.disconnect(); } });
    if (contact) mo.observe(contact, { childList: true, subtree: true });
    addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      removeEventListener("resize", schedule);
    };
  }, []);

  // 2 · fill the channel with water up to the scroll position
  useEffect(() => {
    if (!geo) return;
    const root = rootRef.current!;
    let raf = 0;
    const frame = () => {
      raf = 0;
      const head = scrollY + innerHeight * 0.65 - (root.getBoundingClientRect().top + scrollY);
      const s = geo.samples;
      let lo = 0, hi = N;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (s[mid] < head) lo = mid + 1; else hi = mid; }
      // past the bend the path is horizontal — once the head reaches the spout, fill it all
      const f = head >= s[N] - 4 ? 1 : lo / N;
      const off = String(1 - f);
      waterRef.current?.setAttribute("stroke-dashoffset", off);
      flowRef.current?.setAttribute("stroke-dashoffset", off);
      setPouring(f >= 1);
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(frame); };
    schedule();
    addEventListener("scroll", schedule, { passive: true });
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", schedule); };
  }, [geo]);

  return (
    <div ref={rootRef} className={`aqueduct ${pouring ? "is-pouring" : ""}`} aria-hidden="true">
      <svg width={geo?.w ?? 0} height={geo?.h ?? 0} style={{ display: geo ? "block" : "none" }}>
        <defs>
          <mask id="aq-water" maskUnits="userSpaceOnUse">
            <path d={geo?.channel} pathLength={1} strokeDasharray="1 1" stroke="#fff" strokeWidth="10" fill="none" strokeDashoffset={1} ref={flowRef} />
          </mask>
        </defs>
        <path ref={measureRef} d="" fill="none" stroke="none" />
        {geo && (
          <>
            <path className="aqueduct__arcade" d={geo.arcade} />
            <path className="aqueduct__wall" d={geo.channel} />
            <path ref={waterRef} className="aqueduct__water" d={geo.channel} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} />
            <path className="aqueduct__flow" d={geo.channel} mask="url(#aq-water)" />
            {geo.nodes.map((n) => (
              <g key={n.label} className="aqueduct__node" transform={`translate(${geo.x} ${n.y})`}>
                <circle r="9" />
                <text y="3" textAnchor="middle">{n.label}</text>
              </g>
            ))}
            <g className="aqueduct__pour" transform={`translate(${geo.spout.x} ${geo.spout.y})`}>
              <path className="aqueduct__stream" d={`M 0 0 C -8 10, -10 30, -10 ${geo.basinY - geo.spout.y}`} />
              <circle className="aqueduct__ripple" cx="-10" cy={geo.basinY - geo.spout.y} r="6" />
              <circle className="aqueduct__ripple aqueduct__ripple--2" cx="-10" cy={geo.basinY - geo.spout.y} r="6" />
            </g>
          </>
        )}
      </svg>
    </div>
  );
}
