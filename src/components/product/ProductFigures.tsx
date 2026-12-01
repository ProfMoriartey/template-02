"use client";

import { useEffect, useRef } from "react";
import { site, type Product } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import { gsap, prefersReducedMotion, ScrollTrigger } from "@/lib/gsap";
import styles from "./Product.module.css";

/** Three figure cards. Each rises in, then its number counts up from zero over 1.1 s. */
export function ProductFigures({ product }: { product: Product }) {
  const root = useRef<HTMLDivElement>(null);
  const h = product.result.headline;
  const cards = [
    { prefix: h.prefix, value: h.value, suffix: h.suffix, label: h.label },
    { value: product.ingredients.length, label: site.productPage.figures.ingredients },
    { value: 60, label: site.productPage.figures.panel },
  ];

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-card]"));
    const ctx = gsap.context(() => {
      items.forEach((item, i) => {
        if (ScrollTrigger.isInViewport(item)) return;
        const num = item.querySelector<HTMLElement>("[data-num]")!;
        const target = cards[i].value;
        const c = { v: 0 };
        num.textContent = "0";
        gsap.set(item, { y: 12, autoAlpha: 0 });
        gsap
          .timeline({ scrollTrigger: { trigger: item, start: "top 88%", once: true }, delay: i * 0.06 })
          .to(item, { y: 0, autoAlpha: 1, duration: 0.5, ease: "power3.out" })
          .to(c, { v: target, duration: 1.1, ease: "power3.out", onUpdate: () => (num.textContent = String(Math.round(c.v))) }, "-=0.35");
      });
    }, el);
    return () => {
      ctx.revert();
      items.forEach((item, i) => (item.querySelector<HTMLElement>("[data-num]")!.textContent = String(cards[i].value)));
    };
    // cards are derived from the product
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product]);

  return (
    <section className={`wrap ${styles.section}`}>
      <Reveal as="p" className={styles.kicker}>
        {site.productPage.figuresLabel}
      </Reveal>
      <div ref={root} className={styles.cards}>
        {cards.map((c) => (
          <div key={c.label} data-card="" className={styles.card}>
            <p className={`display tnum ${styles.cardValue}`}>
              {c.prefix}
              <span data-num="">{c.value}</span>
              {c.suffix && <span className={styles.cardSuffix}>{c.suffix}</span>}
            </p>
            <p className={styles.cardLabel}>{c.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
