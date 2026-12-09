/**
 * Static artwork for the fountain stage (viewBox 1200 × 600), after the Trevi Fountain:
 * a palazzo facade (side wings with pedimented windows and balconies, an attic storey with
 * balustrade, statues and a crowning coat of arms), a central triumphal arch with a coffered
 * half-dome and a statue on a shell, giant Corinthian columns framing statue niches and
 * relief panels, travertine rocks (scogliera) with cascades, gilded lion spouts, braziers,
 * and a teal pool with a mosaic floor. Pure SVG + CSS animation; the interactive layer
 * (coins, aim, splashes) lives in Fountain.tsx.
 */

export const SCENE = { W: 1200, H: 600 };
export const POOL = { cx: 600, cy: 440, rx: 470, ry: 58 };

const r2 = (n: number) => Math.round(n * 100) / 100;
function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

/* ---------- small building blocks ---------- */

/** A gilded lion-head mask; the mouth (the spout) is at (0, 19) in local units. */
function Lion({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r="29" fill="#a8833f" />
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return <circle key={i} cx={r2(Math.cos(a) * 26)} cy={r2(Math.sin(a) * 26)} r="9.5" fill={i % 2 ? "#c9a861" : "#b8954f"} />;
      })}
      <circle cx="-14" cy="-17" r="6" fill="#b8954f" />
      <circle cx="14" cy="-17" r="6" fill="#b8954f" />
      <ellipse rx="18" ry="21" fill="#e2cd9c" />
      <path d="M-12 -6 Q-6 -11 0 -6 Q6 -11 12 -6" fill="none" stroke="#8a6a33" strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="-7" cy="-2.5" rx="2.8" ry="1.7" fill="#4a3418" />
      <ellipse cx="7" cy="-2.5" rx="2.8" ry="1.7" fill="#4a3418" />
      <ellipse cy="10" rx="10.5" ry="8.5" fill="#ecdcb4" />
      <path d="M-4.5 3 H4.5 L0 8.5 Z" fill="#6e4f24" />
      <ellipse cy="18.5" rx="6" ry="4" fill="#3b2a14" />
    </g>
  );
}

/** A water jet: a soft stream, bright dashes flowing along it, and a ripple where it lands. */
function Jet({ d, land, delay = 0 }: { d: string; land: [number, number]; delay?: number }) {
  return (
    <g>
      <path d={d} className="trevi__jet" />
      <path d={d} className="trevi__jetflow" style={{ animationDelay: `${delay}s` }} />
      <ellipse cx={land[0]} cy={land[1]} rx="22" ry="5" className="trevi__ambient" style={{ animationDelay: `${delay}s` }} />
    </g>
  );
}

/** A draped marble statue standing on a plinth; base at (0, 0), about 100 units tall. */
function Statue({ x, y, s = 1, flip = false, staff = false }: { x: number; y: number; s?: number; flip?: boolean; staff?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} className="statue">
      <rect x="-16" y="0" width="32" height="9" fill="#e3d8c3" />
      <path d="M-9 -80 Q-15 -58 -13 -32 Q-17 -12 -18 0 H18 Q15 -18 13 -36 Q15 -60 9 -80 Q0 -86 -9 -80 Z" fill="#efe8da" />
      <path d="M-11 -56 Q0 -40 13 -50 M-13 -28 Q2 -18 15 -30 M-4 -70 Q-2 -40 -6 -2" fill="none" stroke="#c2b398" strokeWidth="1.4" />
      <path d="M9 -76 Q20 -66 22 -52" fill="none" stroke="#efe8da" strokeWidth="5" strokeLinecap="round" />
      <path d="M-9 -76 Q-18 -64 -16 -48" fill="none" stroke="#e6dccb" strokeWidth="5" strokeLinecap="round" />
      <circle cy="-89" r="8" fill="#efe8da" />
      <path d="M-8 -91 Q0 -100 8 -91" fill="none" stroke="#c2b398" strokeWidth="1.6" />
      {staff && <line x1="22" y1="-96" x2="22" y2="0" stroke="#d8cbb1" strokeWidth="2.5" />}
    </g>
  );
}

/** A giant Corinthian column (with a fluted shaft and acanthus capital). */
function Column({ x, top = 128, bottom = 392, w = 34 }: { x: number; top?: number; bottom?: number; w?: number }) {
  return (
    <g>
      <rect x={x - 6} y={bottom} width={w + 12} height="12" fill="#ddd1bb" />
      <rect x={x} y={top + 22} width={w} height={bottom - top - 22} fill="url(#tvShaft)" />
      {[0.18, 0.35, 0.5, 0.65, 0.82].map((o) => (
        <line key={o} x1={r2(x + w * o)} y1={top + 24} x2={r2(x + w * o)} y2={bottom - 2} stroke="#cdbfa5" strokeWidth="1.1" />
      ))}
      <path d={`M${x - 4} ${top + 22} Q${x + w / 2} ${top + 6} ${x + w + 4} ${top + 22} Z`} fill="#e6dccb" />
      <path d={`M${x + 2} ${top + 20} q4 -10 8 0 M${x + w / 2 - 4} ${top + 18} q4 -10 8 0 M${x + w - 10} ${top + 20} q4 -10 8 0`} fill="none" stroke="#c2b398" strokeWidth="1.3" />
      <circle cx={x - 2} cy={top + 10} r="4.5" fill="none" stroke="#c2b398" strokeWidth="1.5" />
      <circle cx={x + w + 2} cy={top + 10} r="4.5" fill="none" stroke="#c2b398" strokeWidth="1.5" />
      <rect x={x - 8} y={top} width={w + 16} height="7" fill="#efe7d9" />
    </g>
  );
}

/** A palazzo window: frame, panes, pediment (triangular or segmental) and optional balcony. */
function Window({ x, y, w = 30, h = 46, ped, balcony }: { x: number; y: number; w?: number; h?: number; ped: "tri" | "arc" | "none"; balcony?: boolean }) {
  return (
    <g>
      <rect x={x - 4} y={y - 4} width={w + 8} height={h + 8} fill="#efe7d9" stroke="#d3c6ae" />
      <rect x={x} y={y} width={w} height={h} fill="url(#tvGlass)" />
      <path d={`M${x + w / 2} ${y} V${y + h} M${x} ${y + h * 0.4} H${x + w}`} stroke="#efe7d9" strokeWidth="2" />
      {ped === "tri" && <path d={`M${x - 8} ${y - 6} L${x + w / 2} ${y - 20} L${x + w + 8} ${y - 6} Z`} fill="#efe7d9" stroke="#d3c6ae" />}
      {ped === "arc" && <path d={`M${x - 8} ${y - 6} Q${x + w / 2} ${y - 24} ${x + w + 8} ${y - 6} Z`} fill="#efe7d9" stroke="#d3c6ae" />}
      {balcony && (
        <g>
          <rect x={x - 10} y={y + h + 4} width={w + 20} height="4" fill="#e6dccb" />
          {Array.from({ length: 6 }, (_, i) => <rect key={i} x={r2(x - 8 + i * ((w + 12) / 5))} y={y + h + 8} width="3" height="9" rx="1.5" fill="#e6dccb" />)}
          <rect x={x - 10} y={y + h + 17} width={w + 20} height="3" fill="#ddd1bb" />
        </g>
      )}
    </g>
  );
}

function Balustrade({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  const n = Math.floor((x2 - x1) / 9);
  return (
    <g>
      <rect x={x1} y={y} width={x2 - x1} height="4" fill="#efe7d9" />
      {Array.from({ length: n }, (_, i) => <rect key={i} x={x1 + 3 + i * 9} y={y + 4} width="3.5" height="10" rx="1.5" fill="#e6dccb" />)}
      <rect x={x1} y={y + 14} width={x2 - x1} height="4" fill="#e3d8c3" />
    </g>
  );
}

function Brazier({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cy="-14" r="38" fill="url(#tvGlow)" className="trevi__glow" />
      <path d="M-22 0 Q0 18 22 0 Z" fill="url(#tvGold)" />
      <rect x="-3" y="8" width="6" height="12" fill="#9b6f22" />
      <g className="trevi__flame">
        <path d="M0 -44 C14 -24 18 -10 12 -2 Q0 6 -12 -2 C-18 -10 -12 -26 0 -44 Z" fill="url(#tvFlame)" />
        <path d="M0 -26 C7 -16 8 -8 4 -3 Q0 1 -4 -3 C-8 -8 -6 -16 0 -26 Z" fill="#fff2b8" opacity="0.85" />
      </g>
    </g>
  );
}

/** Travertine rocks (low-poly, two-tone), deterministic. */
function Rocks() {
  const r = rng(77);
  const rocks: { pts: string; shade: string; light: boolean; moss: boolean }[] = [];
  const spans: Array<[number, number]> = [[120, 470], [730, 1080]];
  for (const [a, b] of spans) {
    for (let x = a; x < b; x += 26 + r() * 26) {
      const y = 360 + r() * 46;
      const w = 40 + r() * 50, h = 26 + r() * 34;
      const p = [
        [x - w / 2, y + h * 0.5], [x - w * 0.4, y - h * 0.3], [x - w * 0.1, y - h * 0.55],
        [x + w * 0.3, y - h * 0.45], [x + w / 2, y + h * 0.1], [x + w * 0.35, y + h * 0.55],
      ].map(([px, py]) => `${r2(px + (r() - 0.5) * 8)},${r2(py + (r() - 0.5) * 6)}`);
      const shade = [p[2], p[3], p[4], p[5], `${r2(x)},${r2(y + h * 0.1)}`].join(" ");
      rocks.push({ pts: p.join(" "), shade, light: r() > 0.5, moss: r() > 0.72 });
    }
  }
  return (
    <g>
      {rocks.map((k, i) => (
        <g key={i}>
          <polygon points={k.pts} fill={k.light ? "#e5d8bf" : "#dccdb0"} stroke="#c7b493" strokeWidth="1" />
          <polygon points={k.shade} fill="#c4b08d" opacity="0.75" />
          {k.moss && <ellipse cx={Number(k.pts.split(" ")[1].split(",")[0]) + 6} cy={Number(k.pts.split(" ")[1].split(",")[1]) + 4} rx="7" ry="3" fill="#8a9a5e" opacity="0.8" />}
        </g>
      ))}
    </g>
  );
}

/* ---------- defs ---------- */

export function SceneDefs() {
  return (
    <>
      <linearGradient id="tvSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#bfe0d8" />
        <stop offset="0.6" stopColor="#e4f0e8" />
        <stop offset="1" stopColor="#f3eee4" />
      </linearGradient>
      <radialGradient id="tvSun" cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="#fffbea" stopOpacity="0.95" />
        <stop offset="1" stopColor="#fffbea" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="tvStone" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f6f1e7" />
        <stop offset="1" stopColor="#e2d7c3" />
      </linearGradient>
      <linearGradient id="tvShaft" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#d6c9b0" />
        <stop offset="0.45" stopColor="#faf6ee" />
        <stop offset="1" stopColor="#cbbda2" />
      </linearGradient>
      <linearGradient id="tvNiche" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#a99a7e" />
        <stop offset="1" stopColor="#c8b99d" />
      </linearGradient>
      <linearGradient id="tvGlass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#7fa7a8" />
        <stop offset="1" stopColor="#4f7778" />
      </linearGradient>
      <linearGradient id="tvPink" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#efc2b2" />
        <stop offset="1" stopColor="#e0a995" />
      </linearGradient>
      <linearGradient id="tvPiazza" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e6d9c2" />
        <stop offset="1" stopColor="#d3c3a6" />
      </linearGradient>
      <pattern id="tvCoffer" width="18" height="18" patternUnits="userSpaceOnUse">
        <rect width="18" height="18" fill="#b6a687" />
        <path d="M0 9 L9 0 L18 9 L9 18 Z" fill="#cbbc9f" stroke="#9c8b6c" strokeWidth="1" />
        <circle cx="9" cy="9" r="1.6" fill="#e3d6bb" />
      </pattern>
      <radialGradient id="tvWater" cx="50%" cy="35%" r="70%">
        <stop offset="0" stopColor="#9fe0d6" stopOpacity="0.86" />
        <stop offset="0.6" stopColor="#3fa5a3" stopOpacity="0.86" />
        <stop offset="1" stopColor="#226a70" stopOpacity="0.92" />
      </radialGradient>
      <linearGradient id="tvFall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e6f7f3" stopOpacity="0.95" />
        <stop offset="1" stopColor="#7fd0c6" stopOpacity="0.8" />
      </linearGradient>
      <pattern id="tvStreaks" width="14" height="40" patternUnits="userSpaceOnUse">
        <rect width="14" height="40" fill="url(#tvFall)" />
        <rect x="3" width="2" height="22" fill="#ffffff" opacity="0.75" />
        <rect x="9" y="18" width="1.5" height="16" fill="#ffffff" opacity="0.6" />
        <animateTransform attributeName="patternTransform" type="translate" from="0 0" to="0 40" dur="0.9s" repeatCount="indefinite" />
      </pattern>
      <pattern id="tvMeander" width="28" height="16" patternUnits="userSpaceOnUse">
        <path d="M1 15 V1 H21 V11 H9 V6 H15" fill="none" stroke="#a8987c" strokeWidth="1.6" />
      </pattern>
      <clipPath id="tvWaterClip">
        <ellipse cx={POOL.cx} cy={POOL.cy} rx={POOL.rx} ry={POOL.ry} />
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
      <linearGradient id="tvFlame" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#c2411f" />
        <stop offset="0.5" stopColor="#f08a2c" />
        <stop offset="1" stopColor="#ffd56a" />
      </linearGradient>
      <radialGradient id="tvGlow">
        <stop offset="0" stopColor="#ffcf6e" stopOpacity="0.45" />
        <stop offset="1" stopColor="#ffcf6e" stopOpacity="0" />
      </radialGradient>
    </>
  );
}

/* ---------- layers ---------- */

/** Sky, neighbouring buildings, the palazzo facade, rocks, cascades, and the pool floor + water. */
export function SceneBack({ year }: { year: string }) {
  return (
    <g>
      {/* sky, sun, birds */}
      <rect width="1200" height="600" fill="url(#tvSky)" />
      <circle cx="930" cy="70" r="150" fill="url(#tvSun)" />
      <g className="trevi__birds" fill="none" stroke="#6f8a84" strokeWidth="1.4" strokeLinecap="round">
        <path d="M0 0 q5 -5 10 0 q5 -5 10 0" transform="translate(250 40)" />
        <path d="M0 0 q4 -4 8 0 q4 -4 8 0" transform="translate(285 56)" />
        <path d="M0 0 q4 -4 8 0 q4 -4 8 0" transform="translate(232 62)" />
      </g>

      {/* neighbouring pink palazzi (left & right edges) */}
      {[[-20, 1], [1080, -1]].map(([x]) => (
        <g key={x}>
          <rect x={x} y="96" width="140" height="304" fill="url(#tvPink)" />
          <rect x={x} y="90" width="140" height="8" fill="#e8b6a4" />
          {[0, 1, 2, 3].map((row) => [0, 1, 2].map((col) => (
            <rect key={`${row}-${col}`} x={x + 18 + col * 40} y={116 + row * 64} width="18" height="30" fill="#f6ddd2" stroke="#d99b86" />
          )))}
        </g>
      ))}

      {/* piazza paving in perspective */}
      <rect y="380" width="1200" height="220" fill="url(#tvPiazza)" />
      <g stroke="#c6b597" strokeWidth="1" opacity="0.7">
        {[505, 530, 560, 595].map((y) => <line key={y} x1="0" y1={y} x2="1200" y2={y} />)}
        {Array.from({ length: 15 }, (_, i) => -700 + i * 100).map((x) => <line key={x} x1={600 + x * 0.35} y1="480" x2={600 + x * 1.4} y2="600" />)}
      </g>

      {/* ---- the palazzo ---- */}
      {/* body + side wings */}
      <rect x="110" y="104" width="980" height="296" fill="url(#tvStone)" />
      <rect x="104" y="96" width="992" height="10" fill="#e9e0cf" />
      {/* wing pilasters and windows */}
      {[110, 186, 262, 870, 946, 1022].map((x) => <rect key={x} x={x + 66} y="110" width="10" height="290" fill="#ece4d4" />)}
      {[124, 200, 276, 884, 960, 1036].map((x, i) => (
        <g key={x}>
          <Window x={x + 8} y={136} ped={i % 2 ? "arc" : "tri"} balcony />
          <Window x={x + 8} y={238} ped={i % 2 ? "tri" : "arc"} balcony />
          <Window x={x + 10} y={334} w={26} h={30} ped="none" />
        </g>
      ))}
      <rect x="110" y="218" width="980" height="5" fill="#e6dccb" />
      {/* the attic storey over the wings with a balustrade */}
      <Balustrade x1={112} x2={340} y={78} />
      <Balustrade x1={860} x2={1088} y={78} />

      {/* central triumphal section, slightly projecting */}
      <rect x="318" y="60" width="564" height="340" fill="#f3ede1" />
      <rect x="312" y="112" width="576" height="16" fill="#efe7d9" />
      <rect x="306" y="104" width="588" height="9" fill="#e3d8c3" />
      {Array.from({ length: 48 }, (_, i) => <rect key={i} x={316 + i * 12} y="128" width="6" height="5" fill="#ddd1bb" />)}
      {/* attic with inscription panel */}
      <rect x="430" y="62" width="340" height="40" fill="#ebe3d3" stroke="#d3c6ae" />
      <text x="600" y="88" textAnchor="middle" className="trevi__inscription">AQVA · VIRGO · {year}</text>
      {/* statues on the attic, crowning coat of arms flanked by figures */}
      {[352, 405, 795, 848].map((x) => <Statue key={x} x={x} y={60} s={0.42} flip={x > 600} />)}
      <Statue x={548} y={60} s={0.5} flip />
      <Statue x={652} y={60} s={0.5} />
      <path d="M576 14 H624 V40 Q600 60 576 40 Z" fill="url(#tvGold)" stroke="#9b6f22" />
      <text x="600" y="38" textAnchor="middle" className="trevi__mono">IM</text>
      <path d="M594 14 l6 -10 6 10 z" fill="url(#tvGold)" />

      {/* bays between the giant columns: relief panels above, statue niches below */}
      {[[372, 98], [730, 98]].map(([x, w]) => (
        <g key={x}>
          <rect x={x} y="150" width={w} height="74" fill="#e9e0cf" stroke="#d3c6ae" />
          <g transform={`translate(${x + w / 2 - 22} 214)`}>
            <Statue x={0} y={0} s={0.55} />
            <Statue x={36} y={0} s={0.5} flip staff />
          </g>
          <rect x={x + 12} y="242" width={w - 24} height="140" fill="#b6a687" />
          <path d={`M${x + 12} 262 Q${x + w / 2} 236 ${x + w - 12} 262`} fill="#a99a7e" />
          <Statue x={x + w / 2} y={378} s={1.02} flip={x > 600} staff={x > 600} />
        </g>
      ))}

      {/* central arch with coffered half-dome, inner columns and the statue on a shell */}
      <path d="M494 400 V250 A106 106 0 0 1 706 250 V400 Z" fill="url(#tvNiche)" />
      <path d="M512 250 A88 88 0 0 1 688 250 Z" fill="url(#tvCoffer)" />
      <path d="M512 250 H688" stroke="#e9e0cf" strokeWidth="6" />
      <path d="M494 250 A106 106 0 0 1 706 250" fill="none" stroke="#f3ede1" strokeWidth="12" />
      <path d="M490 250 A110 110 0 0 1 710 250" fill="none" stroke="#d3c6ae" strokeWidth="1.5" />
      <path d="M592 140 H608 L605 158 H595 Z" fill="url(#tvGold)" />
      <Column x={516} top={258} bottom={386} w={18} />
      <Column x={666} top={258} bottom={386} w={18} />
      <path d="M548 352 Q600 300 652 352 Q630 346 600 360 Q570 346 548 352 Z" fill="#e6dccb" stroke="#c2b398" />
      <path d="M560 350 L600 318 L640 350 M580 352 L600 322 L620 352" fill="none" stroke="#c2b398" strokeWidth="1.2" />
      <Statue x={600} y={340} s={1.12} staff />

      {/* the four giant columns */}
      {[334, 470, 694, 830].map((x) => <Column key={x} x={x} />)}

      {/* pool's back rim, then the scogliera rising out of it */}
      <ellipse cx={POOL.cx} cy={POOL.cy - 4} rx={POOL.rx + 22} ry={POOL.ry + 16} fill="#e7ddca" />
      <Rocks />
      <Lion x={300} y={360} s={0.9} />
      <Lion x={900} y={360} s={0.9} />
      {/* pool: back rim, mosaic floor, water */}
      <g clipPath="url(#tvWaterClip)">
        <rect x="100" y="370" width="1000" height="140" fill="#d9c7a3" />
        <g fill="none" strokeWidth="5">
          <ellipse cx="600" cy="452" rx="300" ry="38" stroke="#a8432a" strokeDasharray="7 3" />
          <ellipse cx="600" cy="452" rx="250" ry="31" stroke="#c99a3c" strokeDasharray="6 3" />
          <ellipse cx="600" cy="452" rx="200" ry="25" stroke="#2f6b78" strokeDasharray="5 3" />
          <ellipse cx="600" cy="452" rx="420" ry="52" stroke="#2f6b78" strokeDasharray="7 3" opacity="0.7" />
        </g>
        <ellipse cx={POOL.cx} cy={POOL.cy} rx={POOL.rx} ry={POOL.ry} fill="url(#tvWater)" />
      </g>
    </g>
  );
}

/** Over the water (and any sunk coins): foam, ripples, shine and the lion jets. */
export function SceneMiddle() {
  return (
    <g>
      {/* central stepped cascade */}
      <path d="M538 352 H662 L668 366 H532 Z" fill="#dccdb0" stroke="#c7b493" />
      <path d="M502 388 H698 L708 402 H492 Z" fill="#dccdb0" stroke="#c7b493" />
      <rect x="560" y="340" width="80" height="14" fill="url(#tvStreaks)" opacity="0.85" />
      <path d="M540 366 H660 L668 390 H532 Z" fill="url(#tvStreaks)" opacity="0.85" />
      <path d="M496 402 H704 L716 430 H484 Z" fill="url(#tvStreaks)" opacity="0.85" />
      {/* little side falls between the rocks */}
      {[[200, 396], [420, 392], [780, 392], [1000, 396]].map(([x, y]) => (
        <rect key={x} x={x} y={y} width="16" height={426 - y} fill="url(#tvStreaks)" opacity="0.8" />
      ))}

      <g clipPath="url(#tvWaterClip)">
        <ellipse cx="600" cy="432" rx="130" ry="9" fill="#ffffff" opacity="0.5" />
        {[0, 1, 2].map((i) => (
          <ellipse key={i} cx="600" cy="434" rx="130" ry="14" className="trevi__ambient" style={{ animationDelay: `${i * 0.9}s` }} />
        ))}
        <path d="M160 452 Q260 444 360 454 T560 450 T760 456 T1040 452" className="trevi__shine" />
        <path d="M220 478 Q320 470 420 480 T640 476 T860 480" className="trevi__shine trevi__shine--2" />
      </g>
      <Jet d="M300 377 Q350 360 380 430" land={[380, 430]} />
      <Jet d="M900 377 Q850 360 820 430" land={[820, 430]} delay={0.5} />
    </g>
  );
}

/** Front rim (with a carved meander) and the lion plinths with braziers. */
export function SceneFront() {
  const { cx, cy, rx, ry } = POOL;
  const rim = `M${cx - rx - 22} ${cy} A${rx + 22} ${ry + 16} 0 0 0 ${cx + rx + 22} ${cy} V${cy + 26} A${rx + 22} ${ry + 16} 0 0 1 ${cx - rx - 22} ${cy + 26} Z`;
  return (
    <g>
      <path d={rim} fill="url(#tvStone)" stroke="#cdbfa6" />
      <path d={rim} fill="url(#tvMeander)" opacity="0.55" />
      {[[95, 1], [1105, -1]].map(([x, dir]) => (
        <g key={x}>
          <rect x={x - 46} y="326" width="92" height="208" fill="url(#tvStone)" stroke="#cdbfa6" />
          <rect x={x - 52} y="318" width="104" height="12" fill="#efe7d9" />
          <rect x={x - 52} y="526" width="104" height="14" fill="#e3d8c3" />
          <rect x={x - 32} y="420" width="64" height="94" fill="none" stroke="#d3c6ae" />
          <Lion x={x} y={372} s={1.1} />
          <Jet d={`M${x} 393 Q${x + dir * 70} 380 ${x + dir * 120} 452`} land={[x + dir * 120, 452]} delay={dir > 0 ? 0.2 : 0.7} />
          <Brazier x={x} y={312} />
        </g>
      ))}
    </g>
  );
}
