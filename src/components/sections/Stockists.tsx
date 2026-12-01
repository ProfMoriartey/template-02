import { site } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import { MarkName } from "@/components/ui/MarkName";
import styles from "./Sections.module.css";

const { stockists } = site;

/**
 * Endless strip of stockist marks. The list repeats twice per half so the strip is always wider than
 * the screen; the track moves −50% and loops. Edges fade into the page colour.
 */
export function Stockists() {
  const half = (copy: boolean) => (
    <div className={styles.marqueeHalf} aria-hidden={copy || undefined}>
      {[0, 1].flatMap((round) =>
        stockists.items.map((m) => (
          <div key={`${round}-${m.name}`} className={styles.marqueeItem} aria-hidden={!copy && round > 0 ? true : undefined}>
            <MarkName mark={m} />
          </div>
        )),
      )}
    </div>
  );
  return (
    <section id="after-story" tabIndex={-1} className={styles.stockists} aria-label={stockists.title}>
      <div className="wrap">
        <Reveal as="p" className={styles.kicker}>
          {stockists.title}
        </Reveal>
      </div>
      <div className={styles.marquee}>
        <div
          className={styles.marqueeTrack}
          style={{ animationDuration: `${stockists.items.length * 2 * stockists.secondsPerItem}s` }}
        >
          {half(false)}
          {half(true)}
        </div>
      </div>
    </section>
  );
}
