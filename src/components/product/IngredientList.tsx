"use client";

import { useEffect, useRef } from "react";
import { site, type Ingredient } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import styles from "./Product.module.css";

const pct = (n: number) => `${new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 }).format(n)}%`;

/**
 * The full formula as a table: name, what it does, and the percentage with a bar drawn to scale
 * (100% = full width). Bars grow from the left, 50 ms apart, when the list comes on screen.
 */
export function IngredientList({ items }: { items: Ingredient[] }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const bars = el.querySelectorAll("[data-bar]");
    const ctx = gsap.context(() => {
      gsap.fromTo(
        bars,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.9, ease: "power3.out", stagger: 0.05, scrollTrigger: { trigger: el, start: "top 80%", once: true } },
      );
    }, el);
    return () => ctx.revert();
  }, [items]);

  return (
    <section id="ingredients" className={`wrap ${styles.section}`}>
      <div className={styles.split}>
        <div>
          <Reveal as="h2" className={`display ${styles.sectionTitle}`}>
            {site.productPage.ingredientsLabel}
          </Reveal>
          <Reveal as="p" delay={0.08} className={styles.note}>
            {site.productPage.ingredientsNote}
          </Reveal>
        </div>
        <div ref={root}>
          <table className={styles.formula}>
            <caption className={styles.srOnly}>{site.productPage.ingredientsLabel}</caption>
            <tbody>
              {items.map((i) => (
                <tr key={i.name} className={i.active ? styles.formulaActive : undefined}>
                  <th scope="row">
                    <span className={styles.formulaName}>{i.name}</span>
                    <span className={styles.formulaRole}>{i.role}</span>
                  </th>
                  <td className={styles.formulaBarCell} aria-hidden>
                    <span className={styles.formulaTrack}>
                      <span data-bar="" className={styles.formulaBar} style={{ width: `${Math.max(0.6, i.percent)}%` }} />
                    </span>
                  </td>
                  <td className={`tnum label ${styles.formulaPct}`}>{pct(i.percent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
