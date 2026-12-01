import { site } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import { SerumField } from "@/components/shader/SerumField";
import { Pill } from "@/components/ui/Pill";
import styles from "./Sections.module.css";

const { cta } = site;

/** The closing call to action, on a panel of slowly drifting serum colours (WebGL2). */
export function FinalCta() {
  return (
    <section id={cta.id} className={styles.ctaSection}>
      <div className="wrap">
        <div className={styles.ctaPanel}>
          <SerumField />
          <div className={styles.ctaContent}>
            <Reveal as="p" className="label">
              {cta.eyebrow}
            </Reveal>
            <Reveal as="h2" delay={0.12} className={`display ${styles.ctaTitle}`}>
              {cta.title}
            </Reveal>
            <Reveal as="p" delay={0.2} className={styles.ctaBody}>
              {cta.body}
            </Reveal>
            <Reveal delay={0.3} className={styles.ctaActions}>
              <Pill link={cta.button} />
              <a href={`mailto:${site.email}`} className={styles.ctaEmail}>
                {site.email}
              </a>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
