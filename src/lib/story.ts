/**
 * Timing of the scroll story, in "units" of scroll progress. The hero is one sticky screen; scrolling
 * through it moves p from 0 to `total`. Each unit is UNIT_VH of the viewport height (desktop) of scroll.
 *
 * The windows are worked out from the copy, so a longer statement or more roller words simply
 * lengthen the story instead of rushing it. Written by Chrollo.
 */
export const UNIT_VH = 30;
export const UNIT_VH_PHONE = 26;

/** Letters revealed per unit of scroll, and how long each letter takes to fade in. */
const LETTERS_PER_UNIT = 55;
const LETTER_FADE = 0.25;
/** Units of scroll per roller word. */
const UNITS_PER_WORD = 0.3;

export type StoryTiming = ReturnType<typeof storyTiming>;

export function storyTiming(statementChars: number, rollerWords: number) {
  const lettersSpan = Math.min(2.4, Math.max(1.2, statementChars / LETTERS_PER_UNIT));
  const lettersStart = 0.6;
  const lettersEnd = lettersStart + lettersSpan + LETTER_FADE;

  const statementOut: [number, number] = [lettersEnd + 0.12, lettersEnd + 0.32];
  const rollerIn: [number, number] = [statementOut[1], statementOut[1] + 0.2];
  const rollStart = rollerIn[0] + 0.13;
  const rollEnd = rollStart + Math.max(1, rollerWords - 1) * UNITS_PER_WORD;
  const rollerOut: [number, number] = [rollEnd + 0.1, rollEnd + 0.3];
  const proofIn: [number, number] = [rollerOut[1], rollerOut[1] + 0.23];
  const total = proofIn[1] + 0.22;

  return {
    total,
    /** Headline and the wheel fade together at the start */
    headlineOut: [0.3, 0.6] as [number, number],
    wheelOut: [0.3, 0.7] as [number, number],
    statementIn: [0.4, 0.7] as [number, number],
    letters: { start: lettersStart, span: lettersSpan, fade: LETTER_FADE },
    statementOut,
    rollerIn,
    roll: [rollStart, rollEnd] as [number, number],
    rollerOut,
    proofIn,
  };
}
