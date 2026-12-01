import { site, type Product } from "@/content/site";
import { HairlineDraw } from "@/components/motion/HairlineDraw";
import { Reveal } from "@/components/motion/Reveal";
import styles from "./Product.module.css";

/** Three short columns: when, how much, good to know. */
export function HowToUse({ product }: { product: Product }) {
  return (
    <section className={`wrap ${styles.section}`}>
      <Reveal as="h2" className={`display ${styles.sectionTitle}`}>
        {site.productPage.usageLabel}
      </Reveal>
      <div className={styles.usage}>
        {product.usage.map((u, i) => (
          <div key={u.label} className={styles.usageItem}>
            <HairlineDraw />
            <Reveal delay={i * 0.06}>
              <p className="label">{u.label}</p>
              <p className={styles.usageBody}>{u.body}</p>
            </Reveal>
          </div>
        ))}
      </div>
    </section>
  );
}
