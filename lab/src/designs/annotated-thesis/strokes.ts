// The pen: a small set of hand-drawn strokes, each one path in its own box.
//
// Stroke.astro prints a stroke stretched to whatever it annotates (preserveAspectRatio="none",
// non-scaling stroke, pathLength 1). script.ts then redraws the same path at one unit per pixel,
// because Chromium measures dashes on a non-scaling stroke in screen pixels but normalises
// pathLength in viewBox units, so a stretched stroke cannot be drawn with stroke-dashoffset.
//
// Rule for the path data: absolute M, L, C, and S only, every number part of an x y pair, so the
// script can rescale it by walking the numbers in order.

export interface StrokeShape {
  w: number;
  h: number;
  d: string;
}

export const strokes = {
  // Underlines: one pass, a pass with a flick back, and a shallow wave.
  'underline-a': { w: 100, h: 10, d: 'M0.6 7.2C9 5.4 27 6.9 47 5.6S84 3.2 99.4 4.6' },
  'underline-b': { w: 100, h: 10, d: 'M1.5 4.4C24 3.3 62 3.8 98.5 2.7C71 5.1 43 6.1 15 7.8' },
  'underline-c': { w: 100, h: 10, d: 'M0.8 4.6C12 7.2 33 3.6 53 5.3S87 7 99.2 3.2' },
  // A loose ring that overshoots where it started.
  'circle-a': {
    w: 100,
    h: 40,
    d: 'M31 4.5C13 6 2.5 13 3 21.5C3.6 32 25 37.5 52 36.5C80 35.5 97.5 28 97 18C96.5 8.5 72 2 45 3.5C36 4 27 6 21 9.5',
  },
  // A brace in the margin, its point towards the note.
  'bracket-a': {
    w: 12,
    h: 100,
    d: 'M1.5 1C6 1.6 7.2 3.4 7.2 7L7 45C7 48 8.6 49.5 11 50C8.4 50.6 7 52.2 7.1 55L7.3 93C7.4 96.6 6 98.4 1.2 99',
  },
  // Ticks.
  'tick-a': { w: 20, h: 16, d: 'M2 8.6C3.8 10.2 5.6 12.2 7.2 14.6C9.6 9.2 13.6 4.6 18.6 1.4' },
  'tick-b': { w: 20, h: 16, d: 'M1.6 9.4C3.6 10.6 5.2 12.4 6.6 14.8C9.4 8.6 13 4.4 18.8 2' },
} as const satisfies Record<string, StrokeShape>;

export type StrokeName = keyof typeof strokes;
