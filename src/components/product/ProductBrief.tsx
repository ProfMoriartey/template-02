import { site, type Product } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import styles from "./Product.module.css";

/** A small label on the left, the promise as a big heading on the right, then the story. */
export function ProductBrief({ product }: { product: Product }) {
  return (
    <section className={`wrap ${styles.section} ${styles.brief}`}>
      <Reveal as="p" className={styles.kicker}>
        {site.productPage.briefLabel}
      </Reveal>
      <div className={styles.briefBody}>
        <Reveal as="h2" className={`display ${styles.briefTitle}`}>
          {product.promise}
        </Reveal>
        {product.story.map((p, i) => (
          <Reveal as="p" key={p} delay={0.08 * (i + 1)} className={styles.briefText}>
            {p}
          </Reveal>
        ))}
      </div>
    </section>
  );
}
