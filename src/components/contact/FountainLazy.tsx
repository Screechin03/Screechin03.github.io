"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { whenIdle } from "@/lib/perf";

const Fountain = dynamic(() => import("./Fountain"), {
  ssr: false,
  loading: () => <div className="trevi trevi--placeholder" aria-hidden="true" />,
});

/**
 * Lazy hydration for a below-the-fold island: the fountain's JS is only fetched when
 * the contact section comes within ~1.5 screens of the viewport (or when the browser is
 * idle for a while), keeping it out of the initial bundle entirely.
 */
export default function FountainLazy() {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin: "150% 0px" },
    );
    io.observe(el);
    // warm the chunk during idle time so it's instant when the visitor arrives
    const cancel = whenIdle(() => import("./Fountain"), 6000);
    return () => {
      io.disconnect();
      cancel();
    };
  }, []);

  return (
    <div ref={ref} className="contact__fountain">
      {show ? <Fountain /> : <div className="trevi trevi--placeholder" aria-hidden="true" />}
    </div>
  );
}
