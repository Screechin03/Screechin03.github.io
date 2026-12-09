"use client";

import { useEffect } from "react";
import { clamp, lerp, onAppLoaded } from "@/lib/loaded";

/**
 * Page-wide scroll & pointer behaviours that operate on server-rendered markup:
 * reveal-on-scroll, counters, magnetic buttons, 3D tilt cards,
 * progress bar, hide-on-scroll nav, velocity-skewed marquees.
 */
export default function Effects() {
  useEffect(() => {
    const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s);
    const $$ = <T extends Element = HTMLElement>(s: string) => Array.from(document.querySelectorAll<T>(s));
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const cleanups: Array<() => void> = [];
    const listen = <K extends keyof HTMLElementEventMap>(
      el: HTMLElement | Window, type: K | string, fn: (e: never) => void, opts?: AddEventListenerOptions
    ) => {
      el.addEventListener(type, fn as EventListener, opts);
      cleanups.push(() => el.removeEventListener(type, fn as EventListener, opts));
    };

    /* ---------- counters / rings / bars ---------- */
    const countUp = (el: HTMLElement) => {
      const end = Number(el.dataset.count);
      const start = performance.now();
      const dur = reduceMotion ? 1 : 1700;
      const step = (t: number) => {
        const p = clamp((t - start) / dur, 0, 1);
        el.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 4))));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const onReveal = (el: HTMLElement) => {
      if (el.dataset.count) countUp(el);
      if (el.classList.contains("card")) {
        setTimeout(() => (el.style.transitionDelay = "0ms"), 1600);
      }
    };


    let io: IntersectionObserver | null = null;
    const stopLoaded = onAppLoaded(() => {
      io = new IntersectionObserver(
        (entries) =>
          entries.forEach((en) => {
            if (!en.isIntersecting) return;
            const el = en.target as HTMLElement;
            el.classList.add("in");
            onReveal(el);
            io?.unobserve(el);
          }),
        { threshold: 0.15, rootMargin: "0px 0px -5% 0px" }
      );
      $$(".reveal, .section__title, .card, .contact__title, [data-count]").forEach((el) => io!.observe(el));
      const t = setTimeout(() => $(".hero")?.classList.add("settled"), 2000);
      cleanups.push(() => clearTimeout(t));
    });
    cleanups.push(stopLoaded, () => io?.disconnect());

    /* ---------- magnetic + tilt ---------- */
    if (finePointer) {
      $$("[data-magnetic]").forEach((el) => {
        listen(el, "mousemove", (e: MouseEvent) => {
          const r = el.getBoundingClientRect();
          const x = e.clientX - r.left - r.width / 2;
          const y = e.clientY - r.top - r.height / 2;
          el.style.transform = `translate(${x * 0.3}px, ${y * 0.4}px)`;
        });
        listen(el, "mouseleave", () => (el.style.transform = ""));
      });

      $$(".tilt").forEach((c) => {
        listen(c, "mousemove", (e: MouseEvent) => {
          const r = c.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          c.style.setProperty("--rx", `${(0.5 - py) * 9}deg`);
          c.style.setProperty("--ry", `${(px - 0.5) * 11}deg`);
          c.style.setProperty("--mx", `${px * 100}%`);
          c.style.setProperty("--my", `${py * 100}%`);
        });
        listen(c, "mouseleave", () => {
          c.style.setProperty("--rx", "0deg");
          c.style.setProperty("--ry", "0deg");
        });
      });
    }

    /* ---------- frame loop ---------- */
    const nav = $("#nav");
    const progress = $("#progress");
    const marquees = $("#marquees");
    let lastY = scrollY;
    let vel = 0;
    let raf = 0;

    const frame = () => {
      const y = scrollY;
      const dy = y - lastY;
      lastY = y;
      vel = lerp(vel, dy, 0.1);

      const max = document.documentElement.scrollHeight - innerHeight;
      if (progress) progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

      if (nav) {
        if (dy > 2 && y > 200) nav.classList.add("hidden");
        else if (dy < -2) nav.classList.remove("hidden");
      }

      if (marquees && !reduceMotion) marquees.style.setProperty("--skew", `${clamp(-vel * 0.5, -14, 14)}deg`);

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    cleanups.push(() => cancelAnimationFrame(raf));

    return () => cleanups.forEach((fn) => fn());
  }, []);

  return null;
}
