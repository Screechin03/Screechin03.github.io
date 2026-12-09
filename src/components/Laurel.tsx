/** Small SVG laurel wreath: one branch of leaf pairs along an arc, mirrored. */
export default function Laurel({ className = "laurel" }: { className?: string }) {
  const branch = Array.from({ length: 7 }, (_, k) => {
    const deg = 80 - k * 22;
    const a = (deg * Math.PI) / 180;
    const s = 1 - k * 0.06;
    const theta = deg + 180; // leaf axis follows the growth direction
    // rounded so server and client render identical attribute strings (no hydration mismatch)
    const r2 = (v: number) => Math.round(v * 100) / 100;
    const o = { x: r2(50 + Math.cos(a) * 39), y: r2(50 + Math.sin(a) * 39) };
    const i = { x: r2(50 + Math.cos(a) * 29), y: r2(50 + Math.sin(a) * 29) };
    return (
      <g key={k}>
        <ellipse cx={o.x} cy={o.y} rx={r2(3.6 * s)} ry={r2(8 * s)} transform={`rotate(${theta - 32} ${o.x} ${o.y})`} />
        <ellipse cx={i.x} cy={i.y} rx={r2(3.6 * s)} ry={r2(8 * s)} transform={`rotate(${theta + 32} ${i.x} ${i.y})`} />
      </g>
    );
  });
  const stem = <path d="M52.96 83.87 A34 34 0 0 0 69.5 22.15" fill="none" strokeWidth="1.6" />;
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <g>{stem}{branch}</g>
      <g transform="translate(100 0) scale(-1 1)">{stem}{branch}</g>
    </svg>
  );
}

