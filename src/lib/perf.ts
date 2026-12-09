/**
 * Loading & rendering strategy helpers.
 *
 * - Capability tiering: decide once, up front, how much work this device should do
 *   (WebGL or a CSS poster, how many particles, max pixel ratio).
 * - Idle scheduling: push non-critical work (WebGL boot, below-the-fold widgets)
 *   off the critical path with requestIdleCallback.
 * - Shared preload: the loader and the hero both reuse one in-flight import() promise,
 *   so the 3D chunk is fetched in parallel with fonts and never twice.
 */

export type Tier = "none" | "low" | "high";

type NavigatorExtras = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
};

let cachedTier: Tier | null = null;

export function getTier(): Tier {
  if (cachedTier) return cachedTier;
  if (typeof window === "undefined") return "low";
  const nav = navigator as NavigatorExtras;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = !!nav.connection?.saveData || /(^|-)2g$/.test(nav.connection?.effectiveType ?? "");
  const mem = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 8;
  const webgl = (() => {
    try {
      return !!document.createElement("canvas").getContext("webgl2");
    } catch {
      return false;
    }
  })();

  if (!webgl || reduce || saveData || mem < 2) cachedTier = "none";
  else if (mem < 4 || cores <= 4 || innerWidth < 700) cachedTier = "low";
  else cachedTier = "high";
  return cachedTier;
}

export function whenIdle(cb: () => void, timeout = 1500): () => void {
  if (typeof window === "undefined") return () => {};
  const w = window as Window;
  if (typeof w.requestIdleCallback === "function") {
    const id = w.requestIdleCallback(cb, { timeout });
    return () => w.cancelIdleCallback(id);
  }
  const id = setTimeout(cb, 200); // Safari < 17 has no requestIdleCallback
  return () => clearTimeout(id);
}

let heroChunk: Promise<unknown> | null = null;
/** Start downloading the WebGL hero (three.js + R3F) — idempotent. */
export function preloadHero() {
  heroChunk ??= import("@/components/three/HeroScene");
  return heroChunk;
}
