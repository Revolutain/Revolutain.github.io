# Annotated Thesis

## The idea

A carefully typeset thesis that someone has gone over with a pen: one large serif sentence,
then a hairline ledger of numbered rows, with oxblood underlines, brackets, ticks, one loose
circle, and short notes in the margin. Oxblood is only ever the pen (strokes and notes), the
delta, and current state; body type stays ink.

## Layout

Breakpoints are container queries on `main`, in rem, so that 200 percent text falls back to
the simpler layout instead of squeezing the wide one.

- **Phone (under 40rem):** one column. Each row is its number and label, then its content.
  A margin note sits directly under the line it belongs to, set off by a short oxblood rule.
  Cells stack with hairlines between them. Brackets are not shown (there is no margin to
  bracket into); underlines, ticks, and the circle are.
- **Tablet (40rem to 62rem):** still one column of rows, but cells sit three across with
  upright hairlines, the training formats become a three-cell table, and the form is three
  columns. Notes stay inline under their line.
- **Desktop (62rem and up):** a margin column appears to the right of the ledger. Rules stop
  at the margin; each note sits in it on the baseline of its line, and brackets join a block
  to its note. From 78rem the row label moves into its own first column (four equal columns
  plus the margin). The footer lines up on the same columns.

## Signature module: margin notes and pen strokes

- Markup: lines carry `data-line`; lines with pen work also carry `data-annot`. Strokes are
  `aria-hidden` SVGs from seven reusable paths (`strokes.ts`). Notes are
  `<aside role="note">` placed straight after their line in reading order, with a visually
  hidden "Margin note:" prefix. Note text is always visible; nothing is hover-only.
- **Touch and no-hover:** each line draws once when it scrolls into view (rule from the left,
  then strokes, then the note fades up). Jumping to a section marks everything above it as
  drawn, so nothing is left waiting.
- **Mouse:** the same scroll draw, and pointing at an annotated line redraws its strokes.
- **Keyboard:** focus arriving in an annotated line (link, button, form field) redraws its
  strokes; lines without anything focusable are covered by the scroll path.
- **Reduced motion, or the motion switch off:** everything is drawn and visible, no waiting
  state, no redraw.
- **No script:** everything is drawn and visible, biographies are open, the strokes render
  without any dash pattern.
- With the intro, the pen starts only after the intro has finished.

## Fonts

| File | Bytes |
|---|---|
| Newsreader variable, optical size axis, roman (`newsreader-latin-opsz-normal.woff2`), preloaded | 132,000 |
| Hanken Grotesk variable weight (`hanken-grotesk-latin-wght-normal.woff2`), preloaded | 34,704 |
| DM Mono 400 (`dm-mono-latin-400-normal.woff2`) | 14,820 |
| Total | 181,524 (177.3 kB) |

No italic is loaded or used. Fallback faces are size-adjusted from measured widths (Georgia
93 percent, Arial 101 percent, Courier New 100 percent). The total is close to the 180 kB
budget: there is no room for another file.

## Contrast (WCAG, computed with Python)

| Pair | Ratio |
|---|---|
| Ink `#1c1a18` on stone `#efeae3` (body, headings, field underline) | 14.50:1 |
| Muted `#5c554c` on stone (labels, numbering, captions) | 6.14:1 |
| Oxblood `#6e1f2b` on stone (notes, strokes, current state, errors) | 9.27:1 |
| Stone on ink (buttons) | 14.50:1 |
| Stone on `#3a3632` (button hover) | 10.01:1 |
| Rule `#cfc7bb` on stone (hairlines, decoration only) | 1.40:1 |

`#5c554c` is an added neutral for small labels; it is not in the palette list in the registry.

## Kit workarounds (all inside this folder)

- **Stroke drawing.** Chromium mis-measures dashes when `vector-effect: non-scaling-stroke`,
  `pathLength="1"`, and a stretched viewBox are combined. `script.ts` refits each stroke to
  its pixel box (viewBox and path rescaled, kept in step by a ResizeObserver) and the dash
  pattern applies only to fitted strokes. Unfitted strokes show whole.
- **Rules drawing from the left** are a one-time `scale` transition of my own, not the kit's
  `data-reveal="rule"`: the scroll-linked version undraws on scroll back and leaves rules
  missing in full-page captures.
- **Container queries instead of media queries**, because the 200 percent text test changes
  the root font size, which media-query rem ignores.
- **Wordmark.** The second word is set to the muted neutral so that oxblood stays the pen. In
  the footer the cap height is limited by the container so the inline wordmark cannot
  overflow at 200 percent text on a phone.
- **First paragraph.** The matrix test reads the first `p` in `main`, so the small items that
  come before the first paragraph are spans and lists.
- **Biography panel** has to be a direct child of the disclosure element, so on desktop a
  biography opens inside its own cell (a narrow column) and cannot span the row.

## For the owner and partners to review

- The `h1` is `hero.lead` (the one sentence). `hero.titleLines` is not shown on this page.
- Which phrases are underlined is an editorial choice made here: "pay off", "worth building",
  "who will use it" in the thesis; "the fee is fixed"; "keep what was built running";
  "on its own"; "30-minute" (circled); and the heading of each pledge.
- Which copy became margin notes: `hero.status`, `diagnose.credit`, the three
  `train.fits.items` (placed beside Diagnose 1.3, Build 2.2, and Train 3.2 instead of as a
  list in Train), `build.principles.lead`, `stages[2].summary`, the pledge summaries,
  `partners.lead`, and `contact.response`. All text is unchanged from `site.ts`.
- Interface words added: "Plate I / II / III" (photo captions), "Biography" (button),
  "Margin note:", "Length", and "For" (the last three for screen readers only).
- Partner photos are shown in greyscale, multiplied onto the stone ground, in a hairline
  frame. Confirm that treatment is acceptable for each portrait.
- A full-page capture taken without scrolling shows lines below the first screen in their
  waiting state (rules and notes not yet drawn) unless reduced motion is on. Scrolling
  through first, as the matrix test does, gives a complete capture.
- Checked in Chromium only. The stroke refit was measured there; Safari and Firefox were not
  available to test.
