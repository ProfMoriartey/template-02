"use client";

/** Calls back whenever night mode is switched (the data-theme attribute on <html> changes). */
export function onThemeChange(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}

export const currentTheme = () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

export const THEME_KEY = "vidakai-theme";
