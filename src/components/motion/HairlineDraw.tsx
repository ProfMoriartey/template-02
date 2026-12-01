"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

/** A 1 px rule that draws itself left to right (1.2 s) when its parent reaches 92% of the screen. */
export function HairlineDraw({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { scaleX: 0 },
        { scaleX: 1, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: el.parentElement, start: "top 92%", once: true } },
      );
    });
    return () => ctx.revert();
  }, []);
  return (
    <div
      ref={ref}
      aria-hidden
      className={className}
      style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1, background: "var(--line)", transformOrigin: "left" }}
    />
  );
}
