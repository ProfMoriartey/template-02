"use client";

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

/**
 * Entrance: rises 8 px out of a 4 px blur as it crosses 90% of the screen height, once.
 * Without JavaScript, or with reduced motion, the content is simply there.
 */
export function Reveal({
  children,
  as: Tag = "div",
  delay = 0,
  start = "top 90%",
  className,
  style,
  blurOnly = false,
}: {
  children: ReactNode;
  as?: ElementType;
  delay?: number;
  start?: string;
  className?: string;
  style?: CSSProperties;
  /** Fade out of blur without rising (second lines of titles) */
  blurOnly?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      gsap.set(el, { opacity: 1 });
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: blurOnly ? 0 : 8, filter: "blur(4px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.45,
          ease: "power3.out",
          delay,
          clearProps: "filter,transform",
          scrollTrigger: { trigger: el, start, once: true },
        },
      );
    });
    return () => ctx.revert();
  }, [delay, start, blurOnly]);

  return (
    <Tag ref={ref} className={className} style={style} data-reveal="">
      {children}
    </Tag>
  );
}
