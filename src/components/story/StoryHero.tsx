"use client";

import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import { site } from "@/content/site";
import { gsap, prefersReducedMotion, ScrollTrigger, SplitText } from "@/lib/gsap";
import { ramp } from "@/lib/math";
import { storyTiming, UNIT_VH, UNIT_VH_PHONE } from "@/lib/story";
import { ArrowLink, Pill } from "@/components/ui/Pill";
import { OrbitRing } from "./OrbitRing";
import { ProofRotator, type ProofApi } from "./ProofRotator";
import { Wheel } from "./Wheel";
import styles from "./Story.module.css";

const { story, products, testimonials } = site;

/**
 * The opening of the page: one sticky screen that tells four short chapters as you scroll.
 *
 *  1. Headline over a turning wheel of products
 *  2. The statement (the page's h1), revealed letter by letter
 *  3. "We formulate for" with a slot of words that rolls past
 *  4. Reviews
 *
 * One ScrollTrigger maps the section's scroll progress to p (0 → timing.total). Every layer reads
 * p through ramp(), so each chapter is a pair of windows in src/lib/story.ts. Written by Chrollo.
 */
export function StoryHero() {
  const section = useRef<HTMLElement>(null);
  const headline = useRef<HTMLDivElement>(null);
  const statementLayer = useRef<HTMLDivElement>(null);
  const statement = useRef<HTMLHeadingElement>(null);
  const roller = useRef<HTMLDivElement>(null);
  const proof = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const proofApi = useRef<ProofApi | null>(null);

  const timing = useMemo(() => storyTiming(story.statement.length, story.rollerWords.length), []);
  const lines = story.headline.split(/(?<=[.!?])\s+/);

  useEffect(() => {
    const root = section.current;
    const h1 = statement.current;
    if (!root || !h1 || prefersReducedMotion()) return;
    const layers = { headline: headline.current!, statement: statementLayer.current!, roller: roller.current!, proof: proof.current! };
    const words = Array.from(root.querySelectorAll<HTMLElement>("[data-roll-word]"));
    const T = timing;

    // Letters: split once, re-split when the width changes (lines rewrap)
    let split: SplitText | null = null;
    let chars: HTMLElement[] = [];
    const doSplit = () => {
      split?.revert();
      split = SplitText.create(h1, { type: "words,chars" });
      chars = split.chars as HTMLElement[];
      chars.forEach((c) => (c.style.opacity = "0"));
    };
    doSplit();

    let proofLive = false;
    const render = (p: number) => {
      // Chapter 1: the headline lifts and fades as the wheel goes
      const h = ramp(p, T.headlineOut[0], T.headlineOut[1]);
      gsap.set(layers.headline, { opacity: 1 - h, y: -30 * h });

      // Chapter 2: statement layer, then each letter in reading order
      gsap.set(layers.statement, { opacity: ramp(p, T.statementIn[0], T.statementIn[1]) * (1 - ramp(p, T.statementOut[0], T.statementOut[1])) });
      if (p > T.letters.start - 0.35 && p < T.statementOut[1] + 0.5) {
        const n = chars.length;
        for (let i = 0; i < n; i++) {
          const a = T.letters.start + (i / n) * T.letters.span;
          const t = ramp(p, a, a + T.letters.fade);
          const c = chars[i];
          c.style.opacity = String(t);
          // Blur only while in between, so finished letters cost nothing
          c.style.filter = t <= 0 || t >= 1 ? "" : `blur(${(1 - t) * 6}px)`;
        }
      }

      // Chapter 3: roller layer; words slide through a one-line window
      gsap.set(layers.roller, { opacity: ramp(p, T.rollerIn[0], T.rollerIn[1]) * (1 - ramp(p, T.rollerOut[0], T.rollerOut[1])) });
      if (words.length > 1) {
        const at = ramp(p, T.roll[0], T.roll[1]) * (words.length - 1);
        words.forEach((w, i) => {
          const d = i - at;
          w.style.transform = `translateY(${Math.max(-110, Math.min(110, d * 110))}%)`;
          w.style.opacity = String(1 - Math.min(1, Math.abs(d)));
        });
      }

      // Chapter 4: reviews. Hidden (and out of the tab order) until mostly faded in.
      const q = ramp(p, T.proofIn[0], T.proofIn[1]);
      gsap.set(layers.proof, { autoAlpha: q, pointerEvents: q > 0.5 ? "auto" : "none" });
      if (q > 0.5 !== proofLive) {
        proofLive = q > 0.5;
        proofApi.current?.setLive(proofLive);
      }
    };

    let width = window.innerWidth;
    let resizeTimer = 0;
    const onResize = () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        doSplit();
        render(progress.current);
      }, 200);
    };
    window.addEventListener("resize", onResize);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (st) => {
          progress.current = st.progress * T.total;
          render(progress.current);
        },
      });
    }, root);
    proofApi.current?.setLive(false);
    render(0);

    return () => {
      window.removeEventListener("resize", onResize);
      clearTimeout(resizeTimer);
      ctx.revert();
      split?.revert();
    };
  }, [timing]);

  const vars = {
    "--story-units": timing.total,
    "--unit-vh": `${UNIT_VH}vh`,
    "--unit-vh-phone": `${UNIT_VH_PHONE}vh`,
  } as CSSProperties;

  return (
    <section ref={section} id="top" aria-label="Introduction" className={styles.story} style={vars}>
      <a href="#after-story" className={styles.skip}>
        {story.skipLabel}
      </a>
      <div className={styles.stage}>
        <div className={styles.layerWheel}>
          <Wheel products={products} progress={progress} fade={timing.wheelOut} />
          <OrbitRing products={products} />
        </div>

        <div ref={headline} className={`${styles.layer} ${styles.layerHeadline}`}>
          <div className={styles.headlineInner}>
            <p className={`${styles.rise} ${styles.eyebrow}`} style={{ animationDelay: "0ms" }}>
              {story.eyebrow}
            </p>
            <p className={`display ${styles.headline}`}>
              {lines.map((l, i) => (
                <span key={l} className={styles.rise} style={{ animationDelay: `${(i + 1) * 50}ms` }}>
                  {l}
                </span>
              ))}
            </p>
            <p className={`${styles.rise} ${styles.hint}`} style={{ animationDelay: `${(lines.length + 1) * 50}ms` }}>
              {story.hint}
            </p>
          </div>
        </div>

        <div ref={statementLayer} className={`${styles.layer} ${styles.hidden}`}>
          <h1 ref={statement} className={styles.statement}>
            {story.statement}
          </h1>
        </div>

        <div ref={roller} className={`${styles.layer} ${styles.hidden}`}>
          <div className={styles.rollerBox}>
            <p className={styles.rollerLead}>{story.rollerLead}</p>
            <p className={`display ${styles.rollerWindow}`} aria-label={story.rollerWords.join(", ")}>
              {story.rollerWords.map((w, i) => (
                <span
                  key={w}
                  aria-hidden
                  data-roll-word=""
                  className={styles.rollerWord}
                  style={i === 0 ? undefined : { transform: "translateY(110%)", opacity: 0 }}
                >
                  {w}
                </span>
              ))}
            </p>
            <p className={styles.rollerStatic}>{story.rollerWords.join(" · ")}</p>
          </div>
        </div>

        <div ref={proof} id="proof" className={`${styles.layer} ${styles.hidden} ${styles.layerProof}`}>
          <div className={styles.proofGrid}>
            <h2 className={`display ${styles.proofHeading}`}>{story.proofHeading}</h2>
            <div className={styles.proofRotator}>
              <ProofRotator items={testimonials} tabLabel={story.tabLabel} apiRef={proofApi} />
            </div>
            <div className={styles.proofActions}>
              <Pill link={story.proofCta} />
              {story.proofLinks.map((l) => (
                <ArrowLink key={l.href} link={l} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
