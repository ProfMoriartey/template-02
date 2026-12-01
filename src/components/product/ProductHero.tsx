import { findProduct, site, type Product } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import { SerumField } from "@/components/shader/SerumField";
import { ArrowUpRight } from "@/components/ui/Icons";
import { Floating } from "./Floating";
import { Photo } from "@/components/media/Photo";
import styles from "./Product.module.css";

/**
 * Name, one-line promise and a meta pill, then a wide stage: the product drawn large on its own
 * serum shader, with the first "pairs with" product standing beside it, lower right.
 */
export function ProductHero({ product }: { product: Product }) {
  const companion = findProduct(product.pairs[0]);
  const bare = (p: Product) => (p.media.type === "scene" ? { ...p.media, backdrop: "none" as const, zoom: 1 } : p.media);
  const meta = [product.category, product.size, product.skin];

  return (
    <section id="product-hero" className={`wrap ${styles.hero}`}>
      <div className={styles.heroText}>
        <Reveal as="h1" className={`display ${styles.heroTitle}`}>
          {product.name}
        </Reveal>
        <Reveal as="p" delay={0.1} className={styles.heroIntro}>
          {product.intro}
        </Reveal>
        <Reveal delay={0.2} className={styles.metaWrap}>
          <div className={styles.meta}>
            <ul className={styles.metaList}>
              {meta.map((m, i) => (
                <li key={m}>
                  {i > 0 && <span aria-hidden>/</span>}
                  {m}
                </li>
              ))}
              <li className={styles.metaPrice}>
                <span aria-hidden>/</span>
                {product.price}
              </li>
            </ul>
            <a
              href={product.shopUrl}
              target="_blank"
              rel="noopener"
              className={styles.metaBtn}
              aria-label={`${site.productPage.shopLabel}: ${product.name} (${site.productPage.newTab})`}
            >
              {site.productPage.shopLabel}
              <ArrowUpRight />
            </a>
          </div>
        </Reveal>
      </div>

      <Reveal delay={0.25} className={styles.stage}>
        <SerumField />
        <div className={styles.stageInner} aria-hidden>
          <Floating className={styles.stageMain}>
            <Photo media={bare(product)} ratio="1 / 1" sizes="40vw" bare />
          </Floating>
          {companion && (
            <div className={styles.stageCompanion}>
              <Photo media={bare(companion)} ratio="1 / 1" sizes="20vw" bare />
            </div>
          )}
        </div>
        <p className={`label ${styles.stageLabel}`}>{product.active}</p>
      </Reveal>
    </section>
  );
}
