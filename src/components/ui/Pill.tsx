import type { Link } from "@/content/site";
import { ArrowUpRight } from "./Icons";
import styles from "./ui.module.css";

/** The dark pill button. Opacity dips on hover, the arrow nudges up and right, it presses in to 97%. */
export function Pill({ link, size = "lg", className = "" }: { link: Link; size?: "sm" | "lg"; className?: string }) {
  return (
    <a href={link.href} className={`${styles.pill} ${size === "sm" ? styles.pillSm : ""} ${className}`}>
      {link.label}
      {size === "lg" && <ArrowUpRight className={styles.arrow} />}
    </a>
  );
}

/** Text link with an arrow. Underline appears on hover. */
export function ArrowLink({ link, className = "" }: { link: Link; className?: string }) {
  const external = link.href.startsWith("http");
  return (
    <a
      href={link.href}
      className={`${styles.arrowLink} ${className}`}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      <span>{link.label}</span>
      <ArrowUpRight className={styles.arrow} />
    </a>
  );
}
