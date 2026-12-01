"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** A slow breathing float: up 1.5% and 4% larger and back, six seconds each way. Off for reduced motion. */
export function Floating({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = el.animate([{ transform: "translateY(0) scale(1)" }, { transform: "translateY(-1.5%) scale(1.04)" }], {
      duration: 6000,
      iterations: Infinity,
      direction: "alternate",
      easing: "ease-in-out",
    });
    return () => a.cancel();
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
