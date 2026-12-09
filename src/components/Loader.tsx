"use client";

import { useEffect, useState } from "react";
import { clamp, markAppLoaded } from "@/lib/loaded";
import { getTier, preloadHero } from "@/lib/perf";
import { profile } from "@/lib/data";
import { toRoman } from "@/lib/roman";

/**
 * Real-progress loader.
 *
 * Instead of a fixed timer, the counter tracks actual work running in parallel:
 *   fonts (document.fonts.ready) · the 3D hero chunk (preloaded import) · window load.
 * The displayed number chases the real number with easing, so it never jumps or stalls.
 * Guards: a short floor (so the intro doesn't flash), a hard ceiling (a slow CDN can
 * never hold the page hostage), and a session skip (repeat visits get a quick fade).
 */
const FLOOR_MS = 650;
const CEILING_MS = 3200;
const SESSION_KEY = "cv-intro-seen";

export default function Loader() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (window.__appLoaded) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try { seen = sessionStorage.getItem(SESSION_KEY) === "1"; } catch { /* private mode */ }
    if (reduce || seen) {
      setCount(100);
      const t = window.setTimeout(markAppLoaded, seen ? 120 : 0);
      return () => clearTimeout(t);
    }

    const tasks: Promise<unknown>[] = [
      document.fonts?.ready ?? Promise.resolve(),
      document.readyState === "complete" ? Promise.resolve() : new Promise((r) => addEventListener("load", r, { once: true })),
    ];
    if (getTier() !== "none") tasks.push(preloadHero().catch(() => {}));

    let done = 0;
    tasks.forEach((t) => t.then(() => { done++; }));

    const start = performance.now();
    let shown = 0;
    let raf = 0;
    let timeout = 0;
    let finished = false;

    const tick = (t: number) => {
      const elapsed = t - start;
      // real progress, with a slow creep so the bar visibly moves while waiting
      const real = done / tasks.length;
      const creep = Math.min(0.9, elapsed / CEILING_MS);
      const target = elapsed >= CEILING_MS ? 1 : Math.max(real, creep * 0.6);
      shown += (target - shown) * 0.12;
      const ready = (real >= 1 && elapsed >= FLOOR_MS) || elapsed >= CEILING_MS;
      if (ready && shown > 0.985) shown = 1;
      setCount(Math.round(clamp(shown, 0, 1) * 100));

      if (shown >= 1 && !finished) {
        finished = true;
        try { sessionStorage.setItem(SESSION_KEY, "1"); } catch { /* ignore */ }
        timeout = window.setTimeout(markAppLoaded, 180);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timeout);
    };
  }, []);

  return (
    <div className="loader" aria-hidden="true">
      <div className="loader__top mono">
        <span>{profile.firstName} {profile.lastName}</span>
        <span>Portfolio — MMXXVI</span>
      </div>
      <div className="loader__count">{toRoman(count)}</div>
      <div className="loader__foot mono">
        <span>Loading</span>
        <span>{count}%</span>
      </div>
      <div className="loader__bar" style={{ transform: `scaleX(${count / 100})` }} />
    </div>
  );
}
