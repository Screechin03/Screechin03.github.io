declare global {
  interface Window {
    __appLoaded?: boolean;
  }
}

export const LOADED_EVENT = "app:loaded";

/** Run `cb` once the intro loader has finished (immediately if it already has). */
export function onAppLoaded(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  if (window.__appLoaded) {
    cb();
    return () => {};
  }
  const handler = () => cb();
  window.addEventListener(LOADED_EVENT, handler, { once: true });
  return () => window.removeEventListener(LOADED_EVENT, handler);
}

export function markAppLoaded() {
  window.__appLoaded = true;
  performance.mark?.("app-loaded"); // visible in DevTools → Performance → Timings
  document.body.classList.remove("loading");
  document.body.classList.add("loaded");
  window.dispatchEvent(new Event(LOADED_EVENT));
}

export const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
