import type { CSSProperties } from "react";

/** Renders text as individually animatable characters (animation is pure CSS). */
export default function SplitText({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span className="split" style={{ "--d": `${delay}ms` } as CSSProperties} aria-hidden="true">
        {[...text].map((ch, i) => (
          <span key={i} className="char" style={{ "--i": i } as CSSProperties}>
            {ch === " " ? " " : ch}
          </span>
        ))}
      </span>
    </>
  );
}
