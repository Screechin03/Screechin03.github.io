"use client";

import { useEffect, useState } from "react";

/* ---------- Live local clock ---------- */
export function Clock() {
  const [time, setTime] = useState("--:--");
  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }));
    tick();
    const id = setInterval(tick, 10_000);
    return () => clearInterval(id);
  }, []);
  return <span>{time}</span>;
}

/* ---------- Rotating words ---------- */
export function Rotator({ words, interval = 2400 }: { words: string[]; interval?: number }) {
  const [index, setIndex] = useState(0);
  const prev = (index - 1 + words.length) % words.length;
  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % words.length), interval);
    return () => clearInterval(id);
  }, [words.length, interval]);

  return (
    <span className="rotator" aria-live="polite">
      {words.map((w, i) => (
        <span key={w} className={`serif ${i === index ? "active" : i === prev ? "out" : ""}`}>
          {w}
        </span>
      ))}
    </span>
  );
}

/* ---------- Typewriter ---------- */
export function Typewriter({ phrases }: { phrases: string[] }) {
  const [text, setText] = useState("");
  useEffect(() => {
    let pi = 0, ci = 0, deleting = false;
    let timer = 0;
    const step = () => {
      const word = phrases[pi];
      setText(word.slice(0, ci));
      if (!deleting && ci < word.length) { ci++; timer = window.setTimeout(step, 75); }
      else if (!deleting) { deleting = true; timer = window.setTimeout(step, 1600); }
      else if (ci > 0) { ci--; timer = window.setTimeout(step, 35); }
      else { deleting = false; pi = (pi + 1) % phrases.length; timer = window.setTimeout(step, 350); }
    };
    step();
    return () => clearTimeout(timer);
  }, [phrases]);
  return (
    <>
      <span>{text}</span>
      <span className="caret">|</span>
    </>
  );
}

/* ---------- Copy-email button ---------- */
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const onClick = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      location.href = `mailto:${email}`;
    }
  };
  return (
    <button className="contact__mail" onClick={onClick} data-magnetic data-cursor="Copy">
      {email} <span className="mono">{copied ? "copied ✓" : "click to copy"}</span>
    </button>
  );
}
