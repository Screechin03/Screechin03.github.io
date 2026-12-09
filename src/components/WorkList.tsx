"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { clamp, lerp } from "@/lib/loaded";
import { toRoman } from "@/lib/roman";
import type { Project } from "@/lib/data";

/** Editorial project list with a preview card that trails the cursor. Rows link to the repo. */
export default function WorkList({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState<Project | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const last = useRef<Project>(projects[0]);
  if (active) last.current = active;

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let mx = innerWidth / 2, my = innerHeight / 2, px = mx, py = my, raf = 0, running = false;
    const frame = () => {
      const tilt = clamp((mx - px) * 0.08, -14, 14);
      px = lerp(px, mx, 0.12);
      py = lerp(py, my, 0.12);
      if (previewRef.current) {
        previewRef.current.style.transform = `translate(${px}px, ${py}px) translate(-50%, -50%) rotate(${tilt}deg)`;
      }
      // idle when settled — no permanent rAF loop
      if (Math.abs(mx - px) + Math.abs(my - py) > 0.5) raf = requestAnimationFrame(frame);
      else running = false;
    };
    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (!running) { running = true; raf = requestAnimationFrame(frame); }
    };
    addEventListener("mousemove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("mousemove", onMove);
    };
  }, []);

  // stone tablets tilt toward the cursor; a glint of light follows it across the stone
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const list = listRef.current;
    if (!list || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, item: HTMLElement | null = null, nx = 0.5, ny = 0.5;
    const apply = () => {
      raf = 0;
      if (!item) return;
      item.style.transform = `rotateX(${(0.5 - ny) * 7}deg) rotateY(${(nx - 0.5) * 6}deg) translateZ(0)`;
      item.style.setProperty("--gx", `${nx * 350}%`);
    };
    const onMove = (e: PointerEvent) => {
      const li = (e.target as HTMLElement).closest<HTMLElement>(".work__item");
      if (li !== item && item) item.style.transform = "";
      item = li;
      if (!li) return;
      const r = li.getBoundingClientRect();
      nx = (e.clientX - r.left) / r.width;
      ny = (e.clientY - r.top) / r.height;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onLeave = () => { if (item) item.style.transform = ""; item = null; };
    list.addEventListener("pointermove", onMove, { passive: true });
    list.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      list.removeEventListener("pointermove", onMove);
      list.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const shown = last.current;

  return (
    <>
      <ul ref={listRef} className="work__list" onMouseLeave={() => setActive(null)}>
        {projects.map((p, i) => {
          const href = p.repo ?? p.live;
          const inner = (
            <>
              <span className="mono">{toRoman(i + 1)}</span>
              <div className="work__main">
                <h3>{p.title}</h3>
                <p className="work__blurb">{p.blurb}</p>
                <div className="work__stack">
                  {p.stack.map((s) => <span key={s}>{s}</span>)}
                </div>
              </div>
              <span className="work__meta mono">{p.meta}</span>
              <span className="work__arrow">{href ? "→" : "·"}</span>
            </>
          );
          return (
            <li key={p.title} className="work__item" onMouseEnter={() => setActive(p)}>
              <span className="work__glint" aria-hidden="true" />
              {href ? (
                <a className="work__link" href={href} target="_blank" rel="noopener noreferrer" data-cursor={p.repo ? "Code" : "Visit"}>
                  {inner}
                </a>
              ) : (
                <div className="work__link" data-cursor="Private">{inner}</div>
              )}
              {p.live && p.repo && (
                <a className="work__live mono" href={p.live} target="_blank" rel="noopener noreferrer" data-cursor="Live">
                  Live demo ↗
                </a>
              )}
            </li>
          );
        })}
      </ul>
      <div
        ref={previewRef}
        className={`work__preview ${active ? "show" : ""}`}
        style={{ "--c": shown.color } as CSSProperties}
        aria-hidden="true"
      >
        <div className="work__preview-inner">
          <div className="pv__ui"><i /><i /><i /><b /></div>
          <span className="pv__label">{shown.label}</span>
        </div>
      </div>
    </>
  );
}
