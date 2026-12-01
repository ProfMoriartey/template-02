"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { Media } from "@/content/site";
import { drawScene } from "@/lib/scenes";
import { currentTheme, onThemeChange } from "@/lib/theme";
import styles from "./Photo.module.css";

type SceneMedia = Extract<Media, { type: "scene" }>;

/** Drawn scenes are cached per size and theme, so the 28 wheel cards draw each product once. */
const cache = new Map<string, HTMLCanvasElement>();
function cached(media: SceneMedia, w: number, h: number) {
  const key = `${media.shape}|${media.finish}|${media.backdrop}|${media.label}|${media.zoom ?? 1}|${w}x${h}|${currentTheme()}`;
  let c = cache.get(key);
  if (!c) {
    c = document.createElement("canvas");
    drawScene(c, media, w, h);
    if (cache.size > 80) cache.delete(cache.keys().next().value!);
    cache.set(key, c);
  }
  return c;
}

/**
 * An image slot. A real photo ({ type: "image" }) is shown as is; a scene ({ type: "scene" })
 * is drawn in code once it comes near the screen, and redrawn on resize or theme change.
 */
export function Photo({
  media,
  ratio = "3 / 2",
  sizes = "50vw",
  priority = false,
  className = "",
  bare = false,
}: {
  media: Media;
  ratio?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  /** No placeholder colour behind it (for drawings without a backdrop) */
  bare?: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el || media.type !== "scene") return;
    let lastKey = "";
    let visible = false;
    let timer = 0;
    const draw = (force = false) => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      // Round so slightly different card sizes share one drawing
      const w = Math.round((el.clientWidth * dpr) / 16) * 16;
      const h = Math.round((el.clientHeight * dpr) / 16) * 16;
      const key = `${w}x${h}|${currentTheme()}`;
      if (!w || !h || (!force && key === lastKey)) return;
      lastKey = key;
      const src = cached(media, w, h);
      el.width = w;
      el.height = h;
      el.getContext("2d")?.drawImage(src, 0, 0);
      el.dataset.drawn = "";
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) draw();
      },
      { rootMargin: "40% 0px" },
    );
    const ro = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = window.setTimeout(() => visible && draw(), 150);
    });
    const offTheme = onThemeChange(() => {
      lastKey = "";
      if (visible) draw(true);
    });
    io.observe(el);
    ro.observe(el);
    return () => {
      io.disconnect();
      ro.disconnect();
      offTheme();
      clearTimeout(timer);
    };
  }, [media]);

  return (
    <div className={`${styles.photo} ${bare ? styles.bare : ""} ${className}`} style={{ aspectRatio: ratio }}>
      {media.type === "image" ? (
        <Image src={media.src} alt={media.alt} fill sizes={sizes} priority={priority} className={styles.img} />
      ) : (
        <canvas ref={canvas} className={styles.img} role="img" aria-label={media.alt} />
      )}
    </div>
  );
}
