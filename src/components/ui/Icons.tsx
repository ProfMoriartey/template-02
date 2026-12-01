import type { SVGProps } from "react";

export function ArrowUpRight(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden {...props}>
      <path d="M3 9 9 3M4 3h5v5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Four dots for the menu button */
export function Dots(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden {...props}>
      <circle cx="5" cy="5" r="1.5" />
      <circle cx="11" cy="5" r="1.5" />
      <circle cx="5" cy="11" r="1.5" />
      <circle cx="11" cy="11" r="1.5" />
    </svg>
  );
}

/** The brand mark: a drop with a highlight, used when the header collapses */
export function Drop(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 32" fill="currentColor" aria-hidden {...props}>
      <path d="M12 0C12 0 0 13.6 0 20.4 0 27 5.4 32 12 32s12-5 12-11.6C24 13.6 12 0 12 0Z" />
      <path d="M6.6 21.2c0 3.3 2.3 5.6 5.2 6.1" fill="none" stroke="var(--ground)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/** Half-filled circle: day / night */
export function HalfMoon({ dark, ...props }: SVGProps<SVGSVGElement> & { dark: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden {...props}>
      <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d={dark ? "M8 1.75a6.25 6.25 0 0 0 0 12.5Z" : "M8 1.75a6.25 6.25 0 0 1 0 12.5Z"} fill="currentColor" />
    </svg>
  );
}
