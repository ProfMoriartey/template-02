"use client";

import { useEffect, useState } from "react";
import type { Link } from "@/content/site";
import { ArrowUpRight } from "@/components/ui/Icons";
import styles from "./Product.module.css";

/**
 * A small bar fixed to the bottom of the screen with the product name, price and the shop button.
 * It slides in once the hero has left the screen and out again when the closing call to action arrives,
 * and stays out over the footer.
 */
export function FloatingPill({
  name,
  price,
  link,
  newTabLabel,
  heroId,
  endId,
}: {
  name: string;
  price: string;
  link: Link;
  /** Read out after the label when the link opens a new tab */
  newTabLabel: string;
  heroId: string;
  endId: string;
}) {
  const [pastHero, setPastHero] = useState(false);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const hero = document.getElementById(heroId);
    const end = document.getElementById(endId);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === hero) setPastHero(!e.isIntersecting && e.boundingClientRect.top < 0);
        if (e.target === end) setAtEnd(e.isIntersecting || e.boundingClientRect.top < 0);
      }
    });
    if (hero) io.observe(hero);
    if (end) io.observe(end);
    return () => io.disconnect();
  }, [heroId, endId]);

  const show = pastHero && !atEnd;
  return (
    <div className={styles.floating} data-show={show || undefined}>
      <nav aria-label={name} inert={!show} className={styles.floatingBar}>
        <span className={styles.floatingName}>{name}</span>
        <span className={`tnum ${styles.floatingPrice}`}>{price}</span>
        <a
          href={link.href}
          className={styles.floatingBtn}
          {...(link.href.startsWith("http") ? { target: "_blank", rel: "noopener", "aria-label": `${link.label}: ${name} (${newTabLabel})` } : {})}
        >
          {link.label}
          <ArrowUpRight />
        </a>
      </nav>
    </div>
  );
}
