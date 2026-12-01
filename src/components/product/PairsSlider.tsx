"use client";

import { useEffect, useRef, useState } from "react";
import { site, type Product } from "@/content/site";
import { SectionTitle } from "@/components/motion/SectionTitle";
import { Reveal } from "@/components/motion/Reveal";
import { Photo } from "@/components/media/Photo";
import styles from "./Product.module.css";

const GAP = 20;

/**
 * A row of product cards that scrolls sideways with native scroll snap. With a mouse it can be
 * dragged: dragging starts after 5 px, lets go to the nearest card, and the click that ends a drag
 * does not open a card. Arrow buttons move one card at a time and grey out at either end.
 */
export function PairsSlider({ products }: { products: Product[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const ends = () => {
      setAtStart(el.scrollLeft < 4);
      setAtEnd(el.scrollLeft + el.clientWidth > el.scrollWidth - 4);
    };
    ends();
    el.addEventListener("scroll", ends, { passive: true });
    window.addEventListener("resize", ends);

    let down = false;
    let dragging = false;
    let startX = 0;
    let startLeft = 0;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true;
      dragging = false;
      startX = e.clientX;
      startLeft = el.scrollLeft;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!dragging && Math.abs(dx) > 5) {
        dragging = true;
        el.style.scrollSnapType = "none";
        el.style.cursor = "grabbing";
        el.setPointerCapture(e.pointerId);
      }
      if (dragging) el.scrollLeft = startLeft - dx;
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      down = false;
      el.style.cursor = "";
      if (!dragging) return;
      el.releasePointerCapture?.(e.pointerId);
      const card = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? el.clientWidth;
      el.scrollTo({ left: Math.round(el.scrollLeft / (card + GAP)) * (card + GAP), behavior: "smooth" });
      window.setTimeout(() => (el.style.scrollSnapType = ""), 400);
    };
    const onClick = (e: MouseEvent) => {
      if (!dragging) return;
      e.preventDefault();
      e.stopPropagation();
      dragging = false;
    };
    const noDrag = (e: Event) => e.preventDefault();
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("click", onClick, true);
    el.addEventListener("dragstart", noDrag);
    return () => {
      el.removeEventListener("scroll", ends);
      window.removeEventListener("resize", ends);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("click", onClick, true);
      el.removeEventListener("dragstart", noDrag);
    };
  }, []);

  const move = (d: number) => {
    const el = track.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: d * (card.offsetWidth + GAP), behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <section className={styles.pairs}>
      <div className="wrap">
        <SectionTitle lines={[site.productPage.pairsTitle]} className={styles.sectionTitle} />
      </div>
      <Reveal className={styles.pairsReveal}>
        <div ref={track} className={styles.pairsTrack}>
          {products.map((p) => (
            <a key={p.slug} href={p.href} className={styles.pairCard}>
              <div className={styles.pairImage}>
                <Photo media={p.media} ratio="16 / 10" sizes="(min-width: 768px) 46rem, 85vw" />
              </div>
              <p className={styles.pairName}>
                {p.name} <span className={styles.pairPrice}>{p.price}</span>
              </p>
              <p className={styles.pairActive}>{p.intro}</p>
            </a>
          ))}
        </div>
        {products.length > 1 && (
          <div className={`wrap ${styles.pairsNav}`}>
            <button type="button" className={styles.navBtn} onClick={() => move(-1)} disabled={atStart} aria-label={site.productPage.prev}>
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>
                <path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button type="button" className={styles.navBtn} onClick={() => move(1)} disabled={atEnd} aria-label={site.productPage.next}>
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>
                <path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        )}
      </Reveal>
    </section>
  );
}
