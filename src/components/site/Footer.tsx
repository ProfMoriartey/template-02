import { site } from "@/content/site";
import { FitText } from "@/components/ui/FitText";
import styles from "./Footer.module.css";

const { footer } = site;

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`wrap ${styles.top}`}>
        <div className={styles.cols}>
          {footer.columns.map((col) => (
            <div key={col.title}>
              <p className={styles.title}>{col.title}</p>
              <ul className={styles.list}>
                {col.lines.map((line, i) => (
                  <li key={line} className={i === 0 ? undefined : styles.muted}>
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {footer.nav.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className={styles.title}>{col.title}</p>
              <ul className={styles.list}>
                {col.links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      className={styles.link}
                      {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <a href="/#top" className={styles.wordmark} aria-label={`${site.name}, back to top`}>
          <FitText className="display">{footer.wordmark}</FitText>
        </a>
      </div>
      <div className={styles.legalRow}>
        <div className={`wrap ${styles.legal}`}>
          {footer.legal.map((l, i) => (
            <span key={l.label} className={styles.legalItem}>
              {i > 0 && <span aria-hidden>/</span>}
              <a href={l.href}>{l.label}</a>
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}
