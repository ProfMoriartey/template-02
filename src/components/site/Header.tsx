"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { site } from "@/content/site";
import { Dots, Drop, HalfMoon } from "@/components/ui/Icons";
import { Pill } from "@/components/ui/Pill";
import { onThemeChange, THEME_KEY } from "@/lib/theme";
import styles from "./Header.module.css";

const { header } = site;

/** Studio clock: "Porto · 14:02:11", ticking every second, in the studio's own time zone. */
function Clock() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: site.timeZone });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <p className={styles.clock}>
      {site.city} <span aria-hidden>·</span> <time className="tnum">{time ?? "--:--:--"}</time>
    </p>
  );
}

function ThemeToggle() {
  // Night mode lives on <html data-theme>, set before paint; null while server rendering
  const dark = useSyncExternalStore(
    onThemeChange,
    () => document.documentElement.dataset.theme === "dark",
    () => null,
  );
  if (dark === null) return <span className={styles.iconBtn} aria-hidden />;
  const label = dark ? header.toLight : header.toDark;
  return (
    <button
      type="button"
      className={styles.iconBtn}
      aria-label={label}
      title={label}
      onClick={() => {
        const next = dark ? "light" : "dark";
        document.documentElement.dataset.theme = next;
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch {}
      }}
    >
      <HalfMoon dark={dark} />
    </button>
  );
}

function Menu() {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div className={styles.menuWrap} ref={wrap}>
      <button
        type="button"
        className={styles.menuBtn}
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label={open ? header.closeMenu : header.openMenu}
        onClick={() => setOpen((o) => !o)}
      >
        <Dots />
        <span aria-hidden>{header.menuLabel}</span>
      </button>
      <div id="site-menu" className={styles.panel} data-open={open || undefined} inert={!open}>
        <nav aria-label="Primary" className={styles.nav} onClick={(e) => (e.target as Element).closest("a") && setOpen(false)}>
          {header.nav.map((l) => (
            <a key={l.href + l.label} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className={styles.rule} />
        <p className={`label ${styles.panelLabel}`}>{header.resourcesLabel}</p>
        <ul className={styles.resources}>
          {header.resources.map((l) => (
            <li key={l.href}>
              <a href={l.href} {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/**
 * Sticky header. After 80 px of scroll the wordmark cross-fades to the drop mark while its box
 * narrows (300 ms), leaving more room for the page.
 */
export function Header() {
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const on = () => setCompact(window.scrollY > 80);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <a href="/#top" className={styles.logo} aria-label={header.homeLabel} data-compact={compact || undefined}>
          <span className={`display ${styles.word}`}>{site.shortName}</span>
          <Drop className={styles.mark} />
        </a>
        <div className={styles.right}>
          <Clock />
          <Pill link={header.cta} size="sm" className={styles.cta} />
          <ThemeToggle />
          <Menu />
        </div>
      </div>
    </header>
  );
}
