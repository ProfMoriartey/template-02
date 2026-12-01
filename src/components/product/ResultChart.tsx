"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { site, type Result } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import styles from "./Chart.module.css";

/** The chart is drawn in a 1000-unit-wide box; it gets taller on narrow screens so labels stay legible. */
const W = 1000;
const PAD = { top: 56, right: 48, bottom: 84, left: 120 };

/** Rounds a gridline step up to 1, 2, 2.5 or 5 × a power of ten: 9.5 → 10, 23 → 25, 4 → 5 */
function niceStep(raw: number) {
  const mag = 10 ** Math.floor(Math.log10(raw));
  const f = raw / mag;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * mag;
}

/**
 * Monotone cubic curve through the points: each point's tangent is the harmonic mean of the slopes
 * either side (zero at a peak or dip), so the line never overshoots a measured value.
 */
function monotonePath(pts: { x: number; y: number }[]) {
  if (pts.length < 2) return `M ${pts[0].x} ${pts[0].y}`;
  const slopes = pts.slice(1).map((p, i) => (p.y - pts[i].y) / (p.x - pts[i].x));
  const tangents = pts.map((_, i) => {
    if (i === 0) return slopes[0];
    if (i === pts.length - 1) return slopes[i - 1];
    const a = slopes[i - 1];
    const b = slopes[i];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const p0 = pts[i - 1];
    const p1 = pts[i];
    const dx = (p1.x - p0.x) / 3;
    d += ` C ${p0.x + dx} ${p0.y + tangents[i - 1] * dx}, ${p1.x - dx} ${p1.y - tangents[i] * dx}, ${p1.x} ${p1.y}`;
  }
  return d;
}

/**
 * Test result as a line chart. When 35% of it is on screen, the line draws itself (1.4 s), the points
 * pop in one after another, the fill fades in and the tooltip appears on the last point. The tooltip
 * then follows the pointer to the nearest point.
 */
export function ResultChart({ result }: { result: Result }) {
  const box = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [active, setActive] = useState(result.values.length - 1);
  const H = narrow ? 720 : 360;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    const ro = new ResizeObserver(([e]) => setNarrow(e.contentRect.width > 0 && W / e.contentRect.width > 1.8));
    ro.observe(el);
    return () => {
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  const g = useMemo(() => {
    const { values } = result;
    const lo = Math.min(0, ...values);
    const hi = Math.max(...values, 1);
    // Four to six even gridlines; the top one is the first round value at or above the highest point
    const step = niceStep((hi - lo) / 5);
    const count = Math.max(3, Math.ceil((hi - lo) / step));
    const top = lo + step * count;
    const ticks = Array.from({ length: count + 1 }, (_, i) => lo + step * i);
    const iw = W - PAD.left - PAD.right;
    const ih = H - PAD.top - PAD.bottom;
    const x = (i: number) => PAD.left + (i / Math.max(1, values.length - 1)) * iw;
    const y = (v: number) => PAD.top + ((top - v) / (top - lo)) * ih;
    const pts = values.map((v, i) => ({ x: x(i), y: y(v) }));
    const line = monotonePath(pts);
    const floor = y(lo);
    const area = `${line} L ${pts[pts.length - 1].x} ${floor} L ${pts[0].x} ${floor} Z`;
    return { ticks, x, y, pts, line, area, floor };
  }, [result, H]);

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    const ux = ((e.clientX - r.left) / r.width) * W;
    let best = 0;
    g.pts.forEach((p, i) => {
      if (Math.abs(p.x - ux) < Math.abs(g.pts[best].x - ux)) best = i;
    });
    setActive(best);
  };

  const fmt = (v: number) => `${new Intl.NumberFormat("en-GB", { maximumFractionDigits: 1 }).format(v)}${result.unit}`;
  const tip = g.pts[active];
  const ease = "cubic-bezier(0.23, 1, 0.32, 1)";

  return (
    <section className={`wrap ${styles.section}`}>
      <Reveal className={styles.panel}>
        <div className={styles.head}>
          <p className={styles.title}>
            <span className={styles.kicker}>{site.productPage.chartLabel}</span>
            {result.metric}
          </p>
          <p className={styles.legend}>
            <span aria-hidden className={styles.legendLine} />
            {result.headline.prefix}
            {result.headline.value}
            {result.headline.suffix} · {result.headline.label}
          </p>
        </div>
        <div ref={box} className={styles.plot}>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className={styles.svg}
            role="img"
            aria-label={`${result.metric}: ${result.labels.map((l, i) => `${l} ${fmt(result.values[i])}`).join(", ")}`}
            onPointerMove={onMove}
            onPointerLeave={() => setActive(result.values.length - 1)}
          >
            <defs>
              <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {g.ticks.map((t, i) => (
              <g key={t}>
                <line
                  x1={PAD.left}
                  x2={W - PAD.right}
                  y1={g.y(t)}
                  y2={g.y(t)}
                  className={styles.grid}
                  strokeDasharray={i === 0 ? undefined : "2 10"}
                />
                <text x={PAD.left - 24} y={g.y(t)} className={styles.axis} textAnchor="end" dominantBaseline="middle">
                  {fmt(t)}
                </text>
              </g>
            ))}
            {result.labels.map((l, i) => (
              <text key={l} x={g.x(i)} y={H - PAD.bottom + 48} className={styles.axis} textAnchor="middle">
                {l}
              </text>
            ))}
            <path d={g.area} fill="url(#chart-fill)" style={{ opacity: shown ? 1 : 0, transition: `opacity 1s ${ease} 0.8s` }} />
            <path
              d={g.line}
              className={styles.line}
              pathLength={1}
              style={{ strokeDasharray: 1, strokeDashoffset: shown ? 0 : 1, transition: `stroke-dashoffset 1.4s ${ease}` }}
            />
            <line
              x1={tip.x}
              x2={tip.x}
              y1={tip.y}
              y2={g.floor}
              className={styles.guide}
              style={{ opacity: shown ? 1 : 0, transition: `all 0.5s ${ease}, opacity 0.4s ${ease} 1.1s` }}
            />
            {g.pts.map((p, i) => (
              <circle
                key={i}
                cx={p.x}
                cy={p.y}
                r={i === active ? 9 : 6}
                className={i === active ? styles.dotActive : styles.dot}
                style={{ opacity: shown ? 1 : 0, transition: `opacity 0.4s ${ease} ${0.3 + 0.4 * i}s, r 0.3s ${ease}` }}
              />
            ))}
          </svg>
          <div
            className={styles.tip}
            aria-hidden
            style={{
              left: `${(tip.x / W) * 100}%`,
              top: `${(tip.y / H) * 100}%`,
              opacity: shown ? 1 : 0,
              transition: `left 0.6s ${ease}, top 0.6s ${ease}, opacity 0.4s ${ease} 1.1s`,
            }}
          >
            <span className={styles.tipLabel}>{result.labels[active]}</span>
            <span className={`tnum ${styles.tipValue}`}>{fmt(result.values[active])}</span>
          </div>
        </div>
        <p className={styles.caption}>{result.caption}</p>
      </Reveal>
    </section>
  );
}
