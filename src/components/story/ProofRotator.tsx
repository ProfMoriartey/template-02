"use client";

import { useEffect, useRef, type RefObject } from "react";
import type { Mark } from "@/content/site";
import { gsap, prefersReducedMotion, SplitText } from "@/lib/gsap";
import { MarkName } from "@/components/ui/MarkName";
import styles from "./Story.module.css";

type Testimonial = { quote: string; author: string; role: string; mark: Mark };

/** How long each review stays before the next one, in seconds. The tab's hairline fills over this time. */
const HOLD = 7;

export type ProofApi = { setLive: (live: boolean) => void };

/**
 * Reviews with a row of tabs. The active tab's hairline fills over 7 s, then the next review
 * comes in line by line. Pauses while hovered or focused, while off screen, and while the story
 * has it hidden (setLive).
 */
export function ProofRotator({ items, tabLabel, apiRef }: { items: Testimonial[]; tabLabel: string; apiRef?: RefObject<ProofApi | null> }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || items.length < 2) return;
    const reduce = prefersReducedMotion();
    const slides = Array.from(el.querySelectorAll<HTMLElement>("[data-slide]"));
    const tabs = Array.from(el.querySelectorAll<HTMLButtonElement>("[data-tab]"));
    const fills = Array.from(el.querySelectorAll<HTMLElement>("[data-fill]"));
    const splits = slides.map((s) =>
      Array.from(s.querySelectorAll<HTMLElement>("[data-split]")).map((t) => SplitText.create(t, { type: "lines", autoSplit: true, aria: "none" })),
    );
    const lines = (i: number) => splits[i].flatMap((s) => s.lines);

    let active = 0;
    let swap: gsap.core.Timeline | null = null;
    let timer: gsap.core.Tween | null = null;
    let inView = false;
    let held = false;
    let live = true;

    const mark = (i: number, status: "active" | "leaving" | "inactive") => {
      slides[i].dataset.status = status;
      slides[i].setAttribute("aria-hidden", String(status !== "active"));
      tabs[i].dataset.status = status === "active" ? "active" : "inactive";
      tabs[i].setAttribute("aria-current", String(status === "active"));
    };
    const syncTimer = () => {
      if (!timer) return;
      if (inView && live && !held) timer.resume();
      else timer.pause();
    };
    const startTimer = () => {
      timer?.kill();
      gsap.set(fills, { scaleX: 0 });
      if (reduce) {
        gsap.set(fills[active], { scaleX: 1 });
        return;
      }
      timer = gsap.fromTo(fills[active], { scaleX: 0 }, { scaleX: 1, duration: HOLD, ease: "none", onComplete: () => go((active + 1) % slides.length) });
      syncTimer();
    };
    const go = (next: number) => {
      if (next === active) return;
      swap?.progress(1);
      const prev = active;
      const out = lines(prev);
      const inn = lines(next);
      mark(prev, "leaving");
      mark(next, "active");
      active = next;
      startTimer();
      const done = () => {
        mark(prev, "inactive");
        gsap.set([...out, ...inn, slides[prev], slides[next]], { clearProps: "transform,opacity" });
        swap = null;
      };
      swap = gsap.timeline({ onComplete: done });
      if (reduce) {
        swap.to(slides[prev], { opacity: 0, duration: 0.3 }, 0).fromTo(slides[next], { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0);
      } else {
        swap
          .to(out, { opacity: 0, duration: 0.4, ease: "power2.out", stagger: { amount: 0.1 } }, 0)
          .fromTo(inn, { opacity: 0, yPercent: 40 }, { opacity: 1, yPercent: 0, duration: 0.8, ease: "power3.out", stagger: { amount: 0.3 } }, 0.35);
      }
    };

    const clicks = tabs.map((t, i) => {
      const on = () => go(i);
      t.addEventListener("click", on);
      return on;
    });
    const hold = () => {
      held = true;
      syncTimer();
    };
    const release = (e: Event) => {
      if (e.type === "focusout" && el.contains((e as FocusEvent).relatedTarget as Node)) return;
      held = false;
      syncTimer();
    };
    el.addEventListener("pointerenter", hold);
    el.addEventListener("pointerleave", release);
    el.addEventListener("focusin", hold);
    el.addEventListener("focusout", release);
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      syncTimer();
    });
    io.observe(el);
    if (apiRef) {
      apiRef.current = {
        setLive: (v) => {
          live = v;
          syncTimer();
        },
      };
    }
    slides.forEach((_, i) => mark(i, i === 0 ? "active" : "inactive"));
    startTimer();

    return () => {
      io.disconnect();
      timer?.kill();
      swap?.kill();
      tabs.forEach((t, i) => t.removeEventListener("click", clicks[i]));
      el.removeEventListener("pointerenter", hold);
      el.removeEventListener("pointerleave", release);
      el.removeEventListener("focusin", hold);
      el.removeEventListener("focusout", release);
      splits.forEach((s) => s.forEach((x) => x.revert()));
      if (apiRef) apiRef.current = null;
    };
  }, [items, apiRef]);

  return (
    <div ref={root} className={styles.proof}>
      <div className={styles.tabs}>
        {items.map((t, i) => (
          <button
            key={t.author}
            type="button"
            data-tab=""
            data-status={i === 0 ? "active" : "inactive"}
            className={styles.tab}
            aria-label={`${tabLabel.replace("{n}", String(i + 1))}: ${t.mark.name}`}
          >
            <span className={styles.tabMark}>
              <MarkName mark={t.mark} />
            </span>
            <span className={styles.tabTrack}>
              <span data-fill="" className={styles.tabFill} />
            </span>
          </button>
        ))}
      </div>
      <div className={styles.slides}>
        {items.map((t, i) => (
          <figure key={t.author} data-slide="" data-status={i === 0 ? "active" : "inactive"} className={styles.slide}>
            <blockquote data-split="" className={styles.quote}>
              “{t.quote}”
            </blockquote>
            <figcaption className={styles.cite}>
              <span data-split="">{t.author}</span>
              <span data-split="" className={styles.citeRole}>
                {t.role}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
