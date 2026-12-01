import { Reveal } from "./Reveal";

/** Two-line heading: the first line rises out of a blur, the second only un-blurs, a beat later. */
export function SectionTitle({ lines, className = "", id }: { lines: string[]; className?: string; id?: string }) {
  return (
    <h2 className={`display ${className}`} id={id}>
      {lines.map((line, i) => (
        <Reveal as="span" key={line} delay={i * 0.12} blurOnly={i > 0} style={{ display: "block", textWrap: "balance" }}>
          {line}
        </Reveal>
      ))}
    </h2>
  );
}
