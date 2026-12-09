"use client";

import { useEffect, useState, type ComponentType } from "react";
import { onAppLoaded } from "@/lib/loaded";
import { getTier, preloadHero, whenIdle, type Tier } from "@/lib/perf";

type HeroProps = { tier: Tier; onReady: () => void };

/**
 * Progressive hero: the server renders a CSS "poster" (the gold glow), and the WebGL
 * scene is booted only when (1) the device tier allows it, (2) the intro curtain has
 * finished animating and (3) the main thread is idle. Shader compilation therefore never
 * competes with the first paint or the reveal animation. The canvas fades in over the
 * poster once its first frame is rendered.
 */
export function HeroScene() {
  const [Scene, setScene] = useState<ComponentType<HeroProps> | null>(null);
  const [tier, setTier] = useState<Tier>("none");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = getTier();
    setTier(t);
    if (t === "none") return;
    let cancelIdle = () => {};
    let timer = 0;
    let alive = true;
    const offLoaded = onAppLoaded(() => {
      // let the 1.1s curtain transition finish before compiling shaders
      timer = window.setTimeout(() => {
        cancelIdle = whenIdle(() => {
          preloadHero().then((m) => {
            if (alive) setScene(() => (m as { default: ComponentType<HeroProps> }).default);
          });
        }, 2000);
      }, 900);
    });
    return () => {
      alive = false;
      offLoaded();
      clearTimeout(timer);
      cancelIdle();
    };
  }, []);

  return (
    <div className={`hero__stage ${ready ? "is-ready" : ""}`} data-tier={tier}>
      {Scene && <Scene tier={tier} onReady={() => setReady(true)} />}
    </div>
  );
}
