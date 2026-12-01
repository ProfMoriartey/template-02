"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { site, type Media } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import { Photo } from "@/components/media/Photo";
import { getLenis } from "@/components/motion/SmoothScroll";
import styles from "./Product.module.css";

const t = site.productPage;
const fill = (s: string, n: number, total: number) => s.replace("{n}", String(n)).replace("{total}", String(total));

/**
 * Up to eight pictures in a 2-column (phone) / 4-column grid. A click opens a full-screen lightbox
 * with a counter, previous / next, arrow keys and Esc. Page scroll pauses while it is open and focus
 * goes back to the picture that opened it.
 */
export function ProductGallery({ images }: { images: Media[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const total = Math.min(8, images.length);

  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((d: number) => setOpen((i) => (i === null ? null : (i + d + total) % total)), [total]);

  useEffect(() => {
    if (open === null) return;
    const lenis = getLenis();
    lenis?.stop();
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prevOverflow;
      lenis?.start();
    };
  }, [open, close, step]);

  // Back to the picture that opened it
  useEffect(() => {
    if (open === null) opener.current?.focus({ preventScroll: true });
  }, [open]);

  return (
    <section className={`wrap ${styles.section}`}>
      <Reveal as="p" className={styles.kicker}>
        {t.galleryLabel}
      </Reveal>
      <Reveal className={styles.gallery}>
        {images.slice(0, 8).map((m, i) => (
          <button
            key={m.alt}
            type="button"
            className={styles.galleryTile}
            aria-label={fill(t.galleryOpen, i + 1, total)}
            onClick={(e) => {
              opener.current = e.currentTarget;
              setOpen(i);
            }}
          >
            <Photo media={m} ratio="4 / 5" sizes="(min-width: 768px) 25vw, 50vw" />
            <svg viewBox="0 0 16 16" className={styles.expand} aria-hidden>
              <path d="M3 9v4h4M13 7V3H9M3 13l4-4M13 3 9 7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        ))}
      </Reveal>

      <div
        className={styles.lightbox}
        data-open={open !== null || undefined}
        role="dialog"
        aria-modal="true"
        aria-label={open !== null ? images[open].alt : undefined}
        inert={open === null}
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        <p className={`label tnum ${styles.lbCount}`}>{open !== null ? `${open + 1} / ${total}` : ""}</p>
        <button ref={closeBtn} type="button" className={`${styles.lbBtn} ${styles.lbClose}`} aria-label={t.galleryClose} onClick={close}>
          <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden>
            <path d="m3 3 10 10M13 3 3 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
        <button type="button" className={`${styles.lbBtn} ${styles.lbPrev}`} aria-label={t.galleryPrev} onClick={() => step(-1)}>
          <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden>
            <path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button type="button" className={`${styles.lbBtn} ${styles.lbNext}`} aria-label={t.galleryNext} onClick={() => step(1)}>
          <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden>
            <path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        {open !== null && (
          <div key={open} className={styles.lbImage}>
            <Photo media={images[open]} ratio="4 / 5" sizes="90vw" />
          </div>
        )}
      </div>
    </section>
  );
}
