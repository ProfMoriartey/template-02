"use client";

import { useEffect, useRef, type RefObject } from "react";
import type { Product } from "@/content/site";
import { Photo } from "@/components/media/Photo";
import { gsap } from "@/lib/gsap";
import { ramp } from "@/lib/math";
import styles from "./Story.module.css";

/** One full turn of the wheel, in ms. */
const TURN_MS = 90_000;

/**
 * Products on a giant turning wheel. The list is doubled so the circle is full. Every card sits in
 * the same grid cell with its transform-origin far below it (at the wheel's centre), so a plain
 * rotate() swings it around the rim. The spin is a Web Animation; hover labels spin the other way
 * so names stay upright. Pauses on hover, on keyboard focus, and once scrolled out of sight.
 */
export function Wheel({ products, progress, fade }: { products: Product[]; progress: RefObject<number>; fade: [number, number] }) {
  const root = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const cards = [...products, ...products];
  const count = cards.length;

  useEffect(() => {
    const el = root.current;
    const wheel = ring.current;
    if (!el || !wheel) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const spin = reduce ? null : wheel.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(-360deg)" }], { duration: TURN_MS, iterations: Infinity });
    const labels = Array.from(wheel.querySelectorAll<HTMLElement>("[data-angle]"));
    const counter = spin
      ? labels.map((l) => {
          const a = Number(l.dataset.angle) || 0;
          return l.animate([{ transform: `rotate(${-a}deg)` }, { transform: `rotate(${360 - a}deg)` }], { duration: TURN_MS, iterations: Infinity });
        })
      : [];
    if (!spin) labels.forEach((l) => (l.style.transform = `rotate(${-(Number(l.dataset.angle) || 0)}deg)`));

    let hover = false;
    let focus = false;
    let gone = false;
    const sync = () => {
      const stop = hover || focus || gone;
      for (const a of spin ? [spin, ...counter] : []) {
        if (stop) a.pause();
        else a.play();
      }
    };
    const enter = () => {
      hover = true;
      sync();
    };
    const leave = () => {
      hover = false;
      sync();
    };
    const fin = () => {
      focus = true;
      sync();
    };
    const fout = (e: FocusEvent) => {
      if (wheel.contains(e.relatedTarget as Node)) return;
      focus = false;
      sync();
    };
    wheel.addEventListener("pointerenter", enter);
    wheel.addEventListener("pointerleave", leave);
    wheel.addEventListener("focusin", fin);
    wheel.addEventListener("focusout", fout);

    let last = -1;
    const tick = () => {
      const a = 1 - ramp(progress.current ?? 0, fade[0], fade[1]);
      if (a === last) return;
      last = a;
      gsap.set(el, { autoAlpha: a, pointerEvents: a < 0.3 ? "none" : "auto" });
      gone = a === 0;
      sync();
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      spin?.cancel();
      counter.forEach((a) => a.cancel());
      wheel.removeEventListener("pointerenter", enter);
      wheel.removeEventListener("pointerleave", leave);
      wheel.removeEventListener("focusin", fin);
      wheel.removeEventListener("focusout", fout);
    };
  }, [progress, fade]);

  return (
    <div ref={root} className={styles.wheel}>
      <div className={styles.wheelAnchor}>
        <div ref={ring} className={styles.ring}>
          {cards.map((p, i) => {
            const angle = (360 / count) * i;
            const copy = i >= products.length;
            return (
              <div key={`${p.name}-${i}`} className={styles.spoke} style={{ transform: `rotate(${angle}deg)` }}>
                <a
                  href={p.href}
                  className={styles.card}
                  aria-label={`${p.name}, ${p.active}`}
                  aria-hidden={copy || undefined}
                  tabIndex={copy ? -1 : 0}
                >
                  <Photo media={p.media} ratio="3 / 2" sizes="(min-width: 768px) 208px, 128px" />
                  <span className={styles.cardOverlay}>
                    <span data-angle={angle} className={styles.cardLabel}>
                      <span>{p.name}</span>
                      <span className="label">{p.active}</span>
                    </span>
                  </span>
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
