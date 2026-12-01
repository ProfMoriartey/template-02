import type { Product } from "@/content/site";
import { Photo } from "@/components/media/Photo";
import styles from "./Story.module.css";

const SAMPLES = 256;

/**
 * Even spacing on an ellipse: walk its outline in small steps, total up the arc length, then place
 * tile i at the point i/n of the way round. Plain angles would bunch tiles at the narrow ends.
 */
function ellipsePoints(n: number, rx: number, ry: number) {
  const lengths = new Float64Array(SAMPLES + 1);
  for (let i = 1; i <= SAMPLES; i++) {
    const t = ((i - 0.5) / SAMPLES) * Math.PI * 2;
    lengths[i] = lengths[i - 1] + Math.hypot(rx * Math.sin(t), ry * Math.cos(t));
  }
  const total = lengths[SAMPLES];
  const out: { x: number; y: number }[] = [];
  for (let k = 0; k < n; k++) {
    const target = (k / n) * total;
    let lo = 0;
    let hi = SAMPLES;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (lengths[mid] < target) lo = mid;
      else hi = mid;
    }
    const f = (target - lengths[lo]) / (lengths[hi] - lengths[lo] || 1);
    const t = ((lo + f) / SAMPLES) * Math.PI * 2 - Math.PI / 2;
    out.push({ x: Math.cos(t) * rx, y: Math.sin(t) * ry });
  }
  return out;
}

/** The still version of the wheel, for reduced motion: round tiles evenly spaced on an ellipse. */
export function OrbitRing({ products }: { products: Product[] }) {
  const pts = ellipsePoints(products.length, 46, 42);
  return (
    <div className={styles.orbit} aria-hidden>
      {products.map((p, i) => (
        <a
          key={p.name}
          href={p.href}
          tabIndex={-1}
          className={styles.orbitTile}
          style={{ left: `${(50 + pts[i].x).toFixed(3)}%`, top: `${(50 + pts[i].y).toFixed(3)}%` }}
          title={p.name}
        >
          <Photo media={p.media} ratio="1 / 1" sizes="96px" />
        </a>
      ))}
    </div>
  );
}
