"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

/**
 * Sets its text exactly as wide as its box: font size = current size × box width / text width.
 * Re-measures on resize and once the web fonts have loaded.
 */
export function FitText({ children, className = "" }: { children: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState<number | null>(null);

  useLayoutEffect(() => {
    const b = box.current;
    const t = text.current;
    if (!b || !t) return;
    const fit = () => {
      const fs = parseFloat(getComputedStyle(t).fontSize);
      const tw = t.scrollWidth;
      const bw = b.clientWidth;
      if (tw > 0 && fs > 0) {
        const next = (fs * bw) / tw;
        setSize((prev) => (prev && Math.abs(prev - next) < 0.5 ? prev : next));
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(b);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={box} className={className} style={{ overflow: "hidden" }}>
      <span
        ref={text}
        style={{ display: "inline-block", whiteSpace: "nowrap", fontSize: size ? `${size}px` : "14vw", opacity: size ? 1 : 0 }}
      >
        {children}
      </span>
    </div>
  );
}
