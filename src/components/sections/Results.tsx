"use client";

import { useEffect, useRef } from "react";
import { site } from "@/content/site";
import { SectionTitle } from "@/components/motion/SectionTitle";
import { gsap, prefersReducedMotion, ScrollTrigger } from "@/lib/gsap";
import styles from "./Sections.module.css";

const { results } = site;

/** Three figures. Each rises 12 px into view, then its number counts up from zero over 1.1 s. */
export function Results() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-stat]"));
    const ctx = gsap.context(() => {
      items.forEach((item, i) => {
        const num = item.querySelector<HTMLElement>("[data-num]")!;
        const stat = results.stats[i];
        if (ScrollTrigger.isInViewport(item)) return;
        const counter = { v: 0 };
        num.textContent = "0";
        gsap.set(item, { y: 12, autoAlpha: 0 });
        gsap
          .timeline({ scrollTrigger: { trigger: item, start: "top 88%", once: true } })
          .to(item, { y: 0, autoAlpha: 1, duration: 0.5, ease: "power3.out" })
          .to(
            counter,
            {
              v: stat.value,
              duration: 1.1,
              ease: "power3.out",
              onUpdate: () => (num.textContent = String(Math.round(counter.v))),
              onComplete: () => (num.textContent = String(stat.value)),
            },
            "-=0.35",
          );
      });
    }, el);
    return () => {
      ctx.revert();
      items.forEach((item, i) => (item.querySelector<HTMLElement>("[data-num]")!.textContent = String(results.stats[i].value)));
    };
  }, []);

  return (
    <section id={results.id} className={styles.section}>
      <div className="wrap">
        <SectionTitle lines={results.title} className={styles.title} />
        <div ref={root} className={styles.stats}>
          {results.stats.map((s) => (
            <div key={s.label} data-stat="" className={styles.stat}>
              <p className={`display tnum ${styles.statValue}`}>
                {s.prefix}
                <span data-num="">{s.value}</span>
                <span className={styles.statSuffix}>{s.suffix}</span>
              </p>
              {s.href ? (
                <a href={s.href} className={`${styles.statLabel} ${styles.statLink}`}>
                  {s.label}
                </a>
              ) : (
                <p className={styles.statLabel}>{s.label}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
