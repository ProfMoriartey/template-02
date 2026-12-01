import { site } from "@/content/site";
import { HairlineDraw } from "@/components/motion/HairlineDraw";
import { Reveal } from "@/components/motion/Reveal";
import { SectionTitle } from "@/components/motion/SectionTitle";
import { ArrowLink } from "@/components/ui/Pill";
import styles from "./Sections.module.css";

const { method } = site;

/** Numbered steps on a 12-column grid, hairlines drawing in between, each row blurring in 40 ms after the last. */
export function Method() {
  return (
    <section id={method.id} className={styles.section}>
      <div className="wrap">
        <SectionTitle lines={method.title} className={styles.title} />
        <ol className={styles.steps}>
          {method.steps.map((s, i) => (
            <li key={s.label} className={styles.step}>
              <HairlineDraw />
              <Reveal delay={i * 0.04} className={styles.stepRow}>
                <span className={`label ${styles.stepNum}`}>{String(i + 1).padStart(2, "0")}</span>
                <h3 className={`display ${styles.stepLabel}`}>{s.label}</h3>
                <p className={styles.stepBody}>{s.body}</p>
              </Reveal>
            </li>
          ))}
        </ol>
        <Reveal className={styles.after}>
          <ArrowLink link={method.link} />
        </Reveal>
      </div>
    </section>
  );
}
