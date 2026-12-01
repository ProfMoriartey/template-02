/* eslint-disable @next/next/no-img-element -- logos are small SVG/PNG marks sized by CSS */
import type { Mark } from "@/content/site";
import styles from "./MarkName.module.css";

/**
 * A stockist or press mark. With a logo file (content: logo: "/logos/name.svg") it shows the image;
 * without one it sets the name in one of five type styles, so a row of names still looks like a row of logos.
 */
export function MarkName({ mark }: { mark: Mark }) {
  if (mark.logo) return <img src={mark.logo} alt={mark.name} className={styles.logo} />;
  return <span className={`${styles.mark} ${styles[mark.style]}`}>{mark.name}</span>;
}
