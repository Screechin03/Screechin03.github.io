"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { coins, profile, type CoinId } from "@/lib/data";
import { toRoman } from "@/lib/roman";
import { clamp, lerp } from "@/lib/loaded";

/**
 * "Ad fontem" — contact by tossing a coin into the Trevi Fountain.
 *
 * A small finite-state machine drives the experience:
 *   choose → inscribe → aim → flying → (splash → granted) | missed → aim
 * The toss is a flick gesture: release velocity → projected landing point → parabolic flight
 * with perspective shrink → hit-test against the basin ellipse.
 * Delivery: POST /api/wish (if the server has a mail provider configured), otherwise the
 * visitor gets one-click Gmail / mail-app / copy fallbacks (graceful degradation).
 */

type Phase = "choose" | "inscribe" | "aim" | "flying" | "granted" | "missed";
type Delivery = "idle" | "sending" | "delivered" | "fallback";
type Sunk = { x: number; y: number; metal: string };

const W = 600;
const H = 560;
const START = { x: 300, y: 500 };
const BASIN = { cx: 300, cy: 352, rx: 246, ry: 58 };
const STORAGE_KEY = "trevi-coins";
const GLYPH: Record<string, string> = { gold: "A", silver: "X", bronze: "I" };

const MISS_LINES = [
  "It rolled into the piazza. Fortuna is fickle — try again.",
  "A pigeon is now very rich. Another toss?",
  "Too gentle! The fountain only accepts confident coins.",
];

/* ---------- tiny synthesised sounds (no audio files) ---------- */
let audio: AudioContext | null = null;
function playSound(kind: "splash" | "clink") {
  try {
    audio ??= new AudioContext();
    const ctx = audio;
    const t = ctx.currentTime;
    if (kind === "clink") {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.setValueAtTime(2400, t);
      o.frequency.exponentialRampToValueAtTime(1800, t + 0.2);
      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.3);
      return;
    }
    const len = Math.floor(ctx.sampleRate * 0.6);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.setValueAtTime(2200, t);
    f.frequency.exponentialRampToValueAtTime(350, t + 0.5);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.55, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
    src.connect(f).connect(g).connect(ctx.destination);
    src.start(t);
    const o = ctx.createOscillator();
    const og = ctx.createGain();
    o.frequency.setValueAtTime(950, t);
    o.frequency.exponentialRampToValueAtTime(260, t + 0.14);
    og.gain.setValueAtTime(0.12, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    o.connect(og).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.18);
  } catch {
    /* audio is optional */
  }
}

/* ---------- toss physics ---------- */
type Kind = "water" | "wall" | "miss";
function classify(x: number, y: number): Kind {
  const e = ((x - BASIN.cx) / BASIN.rx) ** 2 + ((y - BASIN.cy) / BASIN.ry) ** 2;
  if (e <= 1) return "water";
  if (y < BASIN.cy && Math.abs(x - BASIN.cx) < BASIN.rx) return "wall"; // overshoot: bounces off the travertine
  return "miss";
}
function project(p0: { x: number; y: number }, v: { x: number; y: number }) {
  let dx = v.x * 300;
  let dy = v.y * 300;
  const d = Math.hypot(dx, dy);
  const max = 560;
  if (d > max) { dx *= max / d; dy *= max / d; }
  const land = { x: p0.x + dx, y: p0.y + dy };
  const dist = Math.hypot(dx, dy);
  const arcH = 70 + dist * 0.35;
  const at = (u: number) => ({
    x: lerp(p0.x, land.x, u),
    y: lerp(p0.y, land.y, u) - arcH * 4 * u * (1 - u),
  });
  return { land, dist, at, kind: classify(land.x, land.y) };
}

export default function Fountain() {
  const stageRef = useRef<HTMLDivElement>(null);
  const coinRef = useRef<HTMLButtonElement>(null);
  const dropsRef = useRef<SVGGElement>(null);
  const pos = useRef({ x: START.x, y: START.y, s: 1, rot: 0, o: 1 });
  const drag = useRef({ active: false, ox: 0, oy: 0, samples: [] as Array<{ x: number; y: number; t: number }> });

  const [phase, setPhase] = useState<Phase>("choose");
  const [coinId, setCoinId] = useState<CoinId>("aureus");
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [preview, setPreview] = useState<{ path: string; x: number; y: number; ok: boolean } | null>(null);
  const [splash, setSplash] = useState<{ id: number; x: number; y: number } | null>(null);
  const [sunk, setSunk] = useState<Sunk[]>([]);
  const [delivery, setDelivery] = useState<Delivery>("idle");
  const [missText, setMissText] = useState("");
  const [hint, setHint] = useState("");
  const [sound, setSound] = useState(true);
  const [copied, setCopied] = useState(false);
  const [nudge, setNudge] = useState(0); // bumps when "To the fountain" is pressed with no message
  const msgRef = useRef<HTMLTextAreaElement>(null);

  const coin = coins.find((c) => c.id === coinId)!;

  useEffect(() => {
    try {
      setSunk(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]"));
    } catch {
      /* ignore */
    }
  }, []);

  /* place the coin (transform only — compositor friendly) */
  const place = useCallback(() => {
    const el = coinRef.current;
    const stage = stageRef.current;
    if (!el || !stage) return;
    const k = stage.clientWidth / W;
    const p = pos.current;
    el.style.transform = `translate(${p.x * k}px, ${p.y * k}px) translate(-50%, -50%) scale(${p.s}) rotateX(${p.rot}deg)`;
    el.style.opacity = String(p.o);
  }, []);

  const resetCoin = useCallback(() => {
    pos.current = { x: START.x, y: START.y, s: 1, rot: 0, o: 1 };
    place();
  }, [place]);

  useEffect(() => {
    if (phase === "aim") resetCoin();
    const onResize = () => place();
    addEventListener("resize", onResize);
    return () => removeEventListener("resize", onResize);
  }, [phase, place, resetCoin]);

  /* generic tween helper */
  const tween = (ms: number, step: (u: number) => void) =>
    new Promise<void>((resolve) => {
      const t0 = performance.now();
      const f = (t: number) => {
        const u = clamp((t - t0) / ms, 0, 1);
        step(u);
        if (u < 1) requestAnimationFrame(f);
        else resolve();
      };
      requestAnimationFrame(f);
    });

  const toView = (e: { clientX: number; clientY: number }) => {
    const r = stageRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * W) / r.width, y: ((e.clientY - r.top) * H) / r.height };
  };

  const velocity = () => {
    const s = drag.current.samples;
    if (s.length < 2) return { x: 0, y: 0 };
    const a = s[0];
    const b = s[s.length - 1];
    const dt = Math.max(b.t - a.t, 8);
    return { x: (b.x - a.x) / dt, y: (b.y - a.y) / dt };
  };

  const previewFor = (v: { x: number; y: number }) => {
    if (v.y > -0.1) return null;
    const pr = project(pos.current, v);
    const pts = Array.from({ length: 18 }, (_, i) => pr.at(i / 17));
    return {
      path: pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" "),
      x: pr.land.x,
      y: pr.land.y,
      ok: pr.kind !== "miss",
    };
  };

  /* ---------- the toss ---------- */
  const sink = async (x: number, y: number) => {
    if (sound) playSound("splash");
    setSplash({ id: Date.now(), x, y });
    animateDrops(x, y);
    await tween(700, (u) => {
      pos.current.y = y + u * 12;
      pos.current.s = 0.5 * (1 - u * 0.25);
      pos.current.o = 1 - u;
      place();
    });
    const next = [...sunk, { x, y: y + 6, metal: coin.metal }].slice(-40);
    setSunk(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
    setPhase("granted");
    deliver();
  };

  const launch = async (v: { x: number; y: number }) => {
    setPreview(null);
    setPhase("flying");
    const p0 = { ...pos.current };
    const pr = project(p0, v);
    const T = 520 + pr.dist * 0.7;
    await tween(T, (u) => {
      const p = pr.at(u);
      pos.current.x = p.x;
      pos.current.y = p.y;
      pos.current.s = lerp(1, 0.5, u);
      pos.current.rot = p0.rot + u * 1080;
      place();
    });

    if (pr.kind === "water") return sink(pr.land.x, pr.land.y);

    if (pr.kind === "wall") {
      if (sound) playSound("clink");
      const target = { x: clamp(pr.land.x, BASIN.cx - 200, BASIN.cx + 200), y: BASIN.cy - 18 };
      const from = { ...pos.current };
      await tween(380, (u) => {
        pos.current.x = lerp(from.x, target.x, u);
        pos.current.y = lerp(from.y, target.y, u * u);
        pos.current.rot += 14;
        place();
      });
      return sink(target.x, target.y);
    }

    // miss: the coin rolls off and fades
    const dir = pr.land.x < BASIN.cx ? -1 : 1;
    const from = { ...pos.current };
    await tween(650, (u) => {
      pos.current.x = from.x + dir * 90 * u;
      pos.current.y = from.y + 30 * u;
      pos.current.rot += 20;
      pos.current.o = 1 - u;
      place();
    });
    setMissText(MISS_LINES[Math.floor(Math.random() * MISS_LINES.length)]);
    setPhase("missed");
    setTimeout(() => setPhase("aim"), 1800);
  };

  const animateDrops = (x: number, y: number) => {
    const g = dropsRef.current;
    if (!g) return;
    const drops = Array.from(g.children) as SVGCircleElement[];
    const state = drops.map(() => ({
      vx: (Math.random() - 0.5) * 5,
      vy: -(2.5 + Math.random() * 4.5),
      px: x,
      py: y,
    }));
    g.style.opacity = "1";
    const t0 = performance.now();
    const f = (t: number) => {
      const done = t - t0 > 900;
      drops.forEach((d, i) => {
        const s = state[i];
        s.vy += 0.32;
        s.px += s.vx;
        s.py += s.vy;
        d.setAttribute("cx", s.px.toFixed(1));
        d.setAttribute("cy", s.py.toFixed(1));
      });
      if (!done) requestAnimationFrame(f);
      else g.style.opacity = "0";
    };
    requestAnimationFrame(f);
  };

  /* ---------- pointer handling (flick) ---------- */
  const onPointerDown = (e: React.PointerEvent) => {
    if (phase !== "aim") return;
    coinRef.current?.setPointerCapture(e.pointerId);
    const v = toView(e);
    drag.current = { active: true, ox: v.x - pos.current.x, oy: v.y - pos.current.y, samples: [{ ...v, t: e.timeStamp }] };
    setHint("");
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.active) return;
    const v = toView(e);
    pos.current.x = clamp(v.x - d.ox, START.x - 150, START.x + 150);
    pos.current.y = clamp(v.y - d.oy, START.y - 120, START.y + 30);
    place();
    d.samples.push({ ...v, t: e.timeStamp });
    while (d.samples.length > 2 && e.timeStamp - d.samples[0].t > 110) d.samples.shift();
    setPreview(previewFor(velocity()));
  };
  const onPointerUp = () => {
    const d = drag.current;
    if (!d.active) return;
    d.active = false;
    const v = velocity();
    if (Math.hypot(v.x, v.y) < 0.35 || v.y > -0.15) {
      setPreview(null);
      setHint("Flick it upward — a quick swipe toward the water.");
      const from = { ...pos.current };
      tween(300, (u) => {
        pos.current.x = lerp(from.x, START.x, u);
        pos.current.y = lerp(from.y, START.y, u);
        place();
      });
      return;
    }
    launch(v);
  };
  const autoToss = () => {
    if (phase !== "aim") return;
    launch({ x: (Math.random() - 0.5) * 0.25, y: -0.52 - Math.random() * 0.08 });
  };

  /* ---------- delivery ---------- */
  const signature = `${name.trim() || "A visitor"}${contact.trim() ? ` (${contact.trim()})` : ""}`;
  const body = `${message.trim()}\n\n— ${signature}\n\n(tossed into the fountain on your portfolio)`;
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}&su=${encodeURIComponent(coin.subject)}&body=${encodeURIComponent(body)}`;
  const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(coin.subject)}&body=${encodeURIComponent(body)}`;

  /**
   * Delivery. The site is a static export (GitHub Pages), so by default there is no server:
   * the visitor sends the pre-written email themselves in one click (Gmail / mail app / copy).
   * If NEXT_PUBLIC_WISH_ENDPOINT is set at build time (any self-hosted endpoint that accepts
   * this JSON), the wish is POSTed there first and the one-click options remain the fallback.
   */
  const deliver = async () => {
    const endpoint = process.env.NEXT_PUBLIC_WISH_ENDPOINT;
    if (!endpoint) return setDelivery("fallback");
    setDelivery("sending");
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coin: coinId, message, name, contact, website: honeypot }),
      });
      const data = res.ok ? await res.json() : null;
      setDelivery(data?.delivered ? "delivered" : "fallback");
    } catch {
      setDelivery("fallback");
    }
  };

  const copyWish = async () => {
    try {
      await navigator.clipboard.writeText(`To: ${profile.email}\nSubject: ${coin.subject}\n\n${body}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* ignore */ }
  };

  const startOver = () => {
    setMessage("");
    setDelivery("idle");
    setSplash(null);
    setPhase("choose");
  };

  const remaining = 280 - message.length;

  return (
    <div className="trevi" data-phase={phase}>
      <div className="trevi__bar">
        <span className="mono">Trevi Fountain · {sunk.length ? `${sunk.length} coin${sunk.length > 1 ? "s" : ""} in the water` : "no coins yet"}</span>
        <button type="button" className="trevi__sound" onClick={() => setSound((s) => !s)} aria-pressed={sound}>
          {sound ? "♪ sound on" : "♪ sound off"}
        </button>
      </div>

      <div
        ref={stageRef}
        className="trevi__stage"
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <svg viewBox={`0 0 ${W} ${H}`} className="trevi__svg" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <defs>
            <linearGradient id="tvStone" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f6f1e7" />
              <stop offset="1" stopColor="#ddd1bc" />
            </linearGradient>
            <linearGradient id="tvNiche" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c9bca4" />
              <stop offset="1" stopColor="#a8987c" />
            </linearGradient>
            <radialGradient id="tvWater" cx="50%" cy="40%" r="70%">
              <stop offset="0" stopColor="#7cc7c4" />
              <stop offset="0.6" stopColor="#3f9aa0" />
              <stop offset="1" stopColor="#2a6f78" />
            </radialGradient>
            <linearGradient id="tvFall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#d9f1ef" stopOpacity="0.95" />
              <stop offset="1" stopColor="#7cc7c4" stopOpacity="0.85" />
            </linearGradient>
            <pattern id="tvStreaks" width="14" height="40" patternUnits="userSpaceOnUse">
              <rect width="14" height="40" fill="url(#tvFall)" />
              <rect x="3" width="2" height="22" fill="#ffffff" opacity="0.7" />
              <rect x="9" y="18" width="1.5" height="16" fill="#ffffff" opacity="0.55" />
              <animateTransform attributeName="patternTransform" type="translate" from="0 0" to="0 40" dur="0.9s" repeatCount="indefinite" />
            </pattern>
            <clipPath id="tvWaterClip">
              <ellipse cx={BASIN.cx} cy={BASIN.cy} rx={BASIN.rx} ry={BASIN.ry} />
            </clipPath>
            <radialGradient id="tvGold" cx="35%" cy="30%" r="70%">
              <stop offset="0" stopColor="#fbe7a6" /><stop offset="1" stopColor="#9b6f22" />
            </radialGradient>
            <radialGradient id="tvSilver" cx="35%" cy="30%" r="70%">
              <stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#8c8c8c" />
            </radialGradient>
            <radialGradient id="tvBronze" cx="35%" cy="30%" r="70%">
              <stop offset="0" stopColor="#f0b47a" /><stop offset="1" stopColor="#7a4320" />
            </radialGradient>
          </defs>

          {/* facade */}
          <rect x="40" y="22" width="520" height="300" fill="url(#tvStone)" />
          <rect x="30" y="14" width="540" height="18" fill="#e9e0cf" />
          <rect x="40" y="40" width="520" height="30" fill="#efe7d9" />
          <text x="300" y="61" textAnchor="middle" className="trevi__inscription">AQVA · VIRGO · {toRoman(new Date().getFullYear())}</text>
          {[78, 128, 446, 496].map((x) => (
            <g key={x}>
              <rect x={x - 4} y="84" width="34" height="12" fill="#e6dcc8" />
              <rect x={x} y="96" width="26" height="206" fill="url(#tvStone)" />
              {[5, 10, 15, 20].map((o) => (
                <line key={o} x1={x + o} y1="98" x2={x + o} y2="300" stroke="#d3c6ae" strokeWidth="1.2" />
              ))}
            </g>
          ))}
          <path d="M214 322 V178 A86 86 0 0 1 386 178 V322 Z" fill="url(#tvNiche)" />
          <path d="M214 178 A86 86 0 0 1 386 178" fill="none" stroke="#efe7d9" strokeWidth="8" />
          {/* cascade */}
          <path d="M262 214 Q300 200 338 214 L350 330 Q300 340 250 330 Z" fill="url(#tvStreaks)" />
          {/* travertine rocks */}
          <path d="M40 322 Q90 292 140 312 T240 300 T340 306 T450 296 T560 318 V340 H40 Z" fill="#d8ccb5" />
          <path d="M60 330 Q120 304 180 322 T300 312 T420 318 T540 326" fill="none" stroke="#c4b598" strokeWidth="3" />

          {/* basin */}
          <ellipse cx={BASIN.cx} cy={BASIN.cy - 4} rx={BASIN.rx + 22} ry={BASIN.ry + 16} fill="#e7ddca" />
          <ellipse cx={BASIN.cx} cy={BASIN.cy} rx={BASIN.rx} ry={BASIN.ry} fill="url(#tvWater)" />
          <g clipPath="url(#tvWaterClip)">
            {sunk.map((c, i) => (
              <ellipse
                key={i}
                cx={c.x}
                cy={c.y}
                rx="7"
                ry="3"
                fill={c.metal === "gold" ? "url(#tvGold)" : c.metal === "silver" ? "url(#tvSilver)" : "url(#tvBronze)"}
                opacity="0.75"
              />
            ))}
            {/* ambient ripples where the cascade meets the pool */}
            {[0, 1, 2].map((i) => (
              <ellipse key={i} cx="300" cy="318" rx="70" ry="14" className="trevi__ambient" style={{ animationDelay: `${i * 0.9}s` } as CSSProperties} />
            ))}
            <path d="M80 340 Q160 332 240 342 T400 338 T520 344" className="trevi__shine" />
            <path d="M120 365 Q200 358 280 366 T440 362" className="trevi__shine trevi__shine--2" />
          </g>
          {/* front rim */}
          <path
            d={`M${BASIN.cx - BASIN.rx - 22} ${BASIN.cy} A${BASIN.rx + 22} ${BASIN.ry + 16} 0 0 0 ${BASIN.cx + BASIN.rx + 22} ${BASIN.cy} V${BASIN.cy + 26} A${BASIN.rx + 22} ${BASIN.ry + 16} 0 0 1 ${BASIN.cx - BASIN.rx - 22} ${BASIN.cy + 26} Z`}
            fill="url(#tvStone)"
            stroke="#cdbfa6"
          />

          {/* splash */}
          {splash && (
            <g key={splash.id} transform={`translate(${splash.x} ${splash.y})`}>
              {[0, 1, 2].map((i) => (
                <ellipse key={i} rx="46" ry="11" className="trevi__ripple" style={{ animationDelay: `${i * 0.18}s` } as CSSProperties} />
              ))}
            </g>
          )}
          <g ref={dropsRef} className="trevi__drops">
            {Array.from({ length: 18 }, (_, i) => <circle key={i} r={1.6 + (i % 3)} cx="-20" cy="-20" />)}
          </g>

          {/* aim assist */}
          {preview && (
            <g className={`trevi__aim ${preview.ok ? "ok" : "bad"}`}>
              <path d={preview.path} />
              <ellipse cx={preview.x} cy={preview.y} rx="16" ry="5" />
            </g>
          )}
        </svg>

        {/* the coin in play */}
        {(phase === "aim" || phase === "flying" || phase === "missed" || phase === "granted") && (
          <button
            ref={coinRef}
            type="button"
            className={`fcoin fcoin--${coin.metal} trevi__coin`}
            onPointerDown={onPointerDown}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), autoToss())}
            aria-label={`${coin.name}: flick upward to toss, or press Enter`}
            data-cursor="drag:Flick"
          >
            <span>{GLYPH[coin.metal]}</span>
          </button>
        )}

        {phase === "aim" && (
          <div className="trevi__hud">
            <p>{hint || "Flick the coin up into the water ↑"}</p>
            <button type="button" className="trevi__link" onClick={autoToss}>or toss it for me</button>
          </div>
        )}
        {phase === "missed" && <div className="trevi__hud trevi__hud--miss"><p>{missText}</p></div>}

        {/* step 1: choose a coin */}
        {phase === "choose" && (
          <div className="trevi__panel">
            <p className="trevi__step mono">I · Choose your coin</p>
            <h3>What brings you to the fountain?</h3>
            <div className="trevi__coins">
              {coins.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="trevi__pick"
                  onClick={() => { setCoinId(c.id); setPhase("inscribe"); }}
                >
                  <span className={`fcoin fcoin--${c.metal}`}><span>{GLYPH[c.metal]}</span></span>
                  <b>{c.intent}</b>
                  <em>{c.name} · {c.metal}</em>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* step 2: inscribe */}
        {phase === "inscribe" && (
          <form
            className="trevi__panel"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (message.trim().length >= 3) return setPhase("aim");
              // never a dead button: explain what's missing and take them there
              setNudge((n) => n + 1);
              msgRef.current?.focus();
            }}
          >
            <p className="trevi__step mono">II · Write your message on the coin</p>
            <div key={nudge} className={`fcoin fcoin--${coin.metal} fcoin--big ${nudge ? "is-nudged" : ""}`}>
              <textarea
                ref={msgRef}
                value={message}
                onChange={(e) => setMessage(e.target.value.slice(0, 280))}
                placeholder={`${coin.prompt}\n(type here)`}
                aria-label="Your message"
                aria-describedby="trevi-msg-help"
                autoFocus
              />
              <span className="fcoin__count">{remaining} left</span>
            </div>
            <p id="trevi-msg-help" className={`trevi__help ${nudge && message.trim().length < 3 ? "is-error" : ""}`}>
              {nudge && message.trim().length < 3
                ? "Write a short message on the coin first (at least 3 characters)."
                : "Click the coin and type your message."}
            </p>
            <div className="trevi__sign">
              <label>
                <span>Signed —</span>
                <input value={name} onChange={(e) => setName(e.target.value.slice(0, 80))} placeholder="your name" autoComplete="name" />
              </label>
              <label>
                <span>Reply at —</span>
                <input value={contact} onChange={(e) => setContact(e.target.value.slice(0, 120))} placeholder="email or @handle" autoComplete="email" />
              </label>
              {/* honeypot: real people never see or fill this */}
              <input className="trevi__hp" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} aria-hidden="true" />
            </div>
            <div className="trevi__actions">
              <button type="button" className="trevi__link" onClick={() => setPhase("choose")}>← another coin</button>
              <button type="submit" className="trevi__go" aria-disabled={message.trim().length < 3}>To the fountain →</button>
            </div>
          </form>
        )}

        {/* step 3: granted */}
        {phase === "granted" && (
          <div className="trevi__panel trevi__panel--granted">
            <p className="trevi__step mono">III · Wish received</p>
            <h3>Your coin is in the fountain.</h3>
            {delivery === "sending" && <p className="trevi__status">Sending your message to Indradeep…</p>}
            {delivery === "delivered" && <p className="trevi__status">✓ Delivered! I&apos;ll get back to you soon.</p>}
            {delivery === "fallback" && (
              <>
                <p className="trevi__status">One last step — send your message in one click:</p>
                <div className="trevi__send">
                  <a href={gmail} target="_blank" rel="noopener noreferrer">Gmail ↗</a>
                  <a href={mailto}>Mail app ↗</a>
                  <button type="button" onClick={copyWish}>{copied ? "Copied ✓" : "Copy wish"}</button>
                </div>
              </>
            )}
            <button type="button" className="trevi__link" onClick={startOver}>Toss another coin</button>
          </div>
        )}
      </div>
    </div>
  );
}
