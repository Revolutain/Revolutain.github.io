# The lab kit

Everything a design shares with the other seven: the document shell, the delta mark and wordmark,
the intro, the delta navigation, the header and menu, fluid tokens, and a few small behaviours.
A design supplies its own typefaces, colours, layout, and one interactive module.

**The kit is frozen while designs are being built.** A design never edits `kit/`, `brand/`,
`content/`, `tests/`, or another design. If the kit cannot do something, the design works around it
inside its own folder and says so in its notes.

## What a design is

```
lab/src/designs/<slug>/Page.astro     the page (required)
lab/src/designs/<slug>/style.css      its styles, imported by Page.astro
lab/src/designs/<slug>/script.ts      its behaviour, loaded by <script>import './script.ts';</script>
lab/src/designs/<slug>/*.astro        any components of its own
lab/public/img/<slug>/                images, each with its licence in lab/public/img/<slug>/CREDITS.md
```

`lab/src/pages/<slug>/index.astro` and the `ready` flag in `designs/registry.ts` are added by the
maintainer once the design passes the tests. `designs/distributary/` is the reference build.

## The page skeleton

```astro
---
import display from '@fontsource-variable/fraunces/files/fraunces-latin-opsz-normal.woff2?url';
import { hero, meta, diagnose /* ... */ } from '../../content/site';
import BaseLayout from '../../kit/BaseLayout.astro';
import ContactForm from '../../kit/ContactForm.astro';
import DeltaNav from '../../kit/DeltaNav.astro';
import Font from '../../kit/Font.astro';
import FooterBasics from '../../kit/FooterBasics.astro';
import SiteHeader from '../../kit/SiteHeader.astro';
import { designBySlug } from '../registry';
import './style.css';

const design = designBySlug('<slug>');
---

<BaseLayout slug={design.slug} title={meta.title} description={meta.description} themeColor={design.themeColor} scheme={design.ground}>
  <Fragment slot="head">
    <Font family="Fraunces" src={display} weight="100 900" preload fallback={{ local: 'Georgia', sizeAdjust: '101%' }} />
  </Fragment>

  <SiteHeader />
  <main id="main">
    <section id="top"> <DeltaNav /> <h1>...</h1> </section>
    <section id="diagnose"> <h2>...</h2> </section>
    <!-- build, train, sustain, approach, partners, in that order -->
    <section id="contact"> <h2>...</h2> <ContactForm /> </section>
  </main>
  <footer> <FooterBasics /> </footer>
</BaseLayout>

<script>
  import './script.ts';
</script>
```

Rules the tests enforce (`lab/tests/`):

- One `h1`. Sections `diagnose, build, train, sustain, approach, partners, contact` exist inside
  `main`, in that order, each a `<section id>` with exactly one `h2`.
- `SiteHeader` and `DeltaNav` are used once each. The seven delta labels are links to `#<id>`.
- All copy comes from `content/site.ts`. Do not invent facts, numbers, clients, or quotes, and do
  not add an email address or phone number. Short interface words (button labels, captions) are
  fine. The brand is written "Alluvial Strategy".
- `ContactForm` is used for the form, and `FooterBasics` appears in the footer (link to the index,
  replay the intro, pause motion).
- Nothing loads from another origin: fonts come from the installed Fontsource packages through
  `Font.astro`, images from `lab/public/img/<slug>/`.

## Theme tokens a design sets

On `:root` in `style.css` (unlayered, so it wins over the kit):

| Token | Use |
|---|---|
| `--ground` | page background |
| `--ink` | text |
| `--muted` | secondary text; at least 4.5:1 on `--ground` |
| `--line` | hairlines and borders |
| `--accent` | the delta, links, current state |
| `--on-accent` | text on `--accent` |
| `--focus` | focus ring colour, if `--accent` does not show on the ground |
| `--font-display`, `--font-text`, `--font-mono` | font stacks; name the fallback face `'<Family> Fallback'` second |
| `--header-ground` | header background, if not the ground |

A section on a different ground (a dark band, say) re-declares the same tokens on that section.

## Tokens the kit provides

- Type: `--step--1` (13 to 14 px) `--step-0` (16 to 18) `--step-1` `--step-2` `--step-3` `--step-4`
  `--step-5` `--step-6` (44 to 100). All fluid between 320 and 1440 px wide, fixed above.
- Space: `--space-2xs` `--space-xs` `--space-s` `--space-m` `--space-l` `--space-xl` `--space-2xl`
  `--space-3xl`.
- Page: `--gutter`, `--gutter-left`, `--gutter-right` (they include the notch insets), `--measure`
  (66ch), `--page-max` (90rem), `--header-h`.
- Easing: `--ease-out`, `--ease-in-out`.

## Screen sizes

Write the phone layout first, as the default CSS, then add `@media (min-width: ...)` or container
queries for more room. Every design is tested at 320x568, 360x800, 390x844, 430x932, 844x390
(phone on its side), 768x1024, 1024x768, 1280x800, 1440x900, 1920x1080, and 2560x1440, and must:

- never scroll sideways;
- keep every link and button at least 44 px in both directions, with no hover-only behaviour
  (put hover styles inside `@media (hover: hover)`);
- keep text at 12 px or more, body copy at 16 px or more, form fields at 16 px or more;
- use `svh`/`dvh` rather than `vh` for anything sized to the screen, and the gutter tokens rather
  than fixed padding at the page edge;
- stay inside `--page-max` or a deliberate full-bleed on very wide screens, so type does not
  stretch;
- still fit with text enlarged to 200 percent, at 1280 and at 390 wide. Two things break this
  most often: grid columns written `1fr` (write `minmax(0, 1fr)`, or a long word holds the column
  open), and a fixed column beside text (let the text wrap below it, as `.person` does in
  `distributary/style.css`).

## Motion

Nothing moves unless `<html>` has the class `motion-ok`. The head script adds it only when the
system allows motion and the visitor has not paused it. So every animation and every transition
of position, size, or opacity is written as:

```css
html.motion-ok .thing { transition: translate 0.3s var(--ease-out); }
```

and the state without it is the finished, readable page. In script use `motionOk()` and
`onMotionChange()` from `kit/motion.ts`. Scroll-driven CSS goes inside
`@supports (animation-timeline: view())` and under `html.motion-ok`. Animate `transform`,
`translate`, `scale`, `rotate`, `opacity`, `clip-path`, and `stroke-dashoffset` only; the one
exception is `grid-template-rows` for a disclosure.

## Components

| File | What it is |
|---|---|
| `BaseLayout.astro` | Document shell. Props `slug, title, description, themeColor, scheme?, intro?`. Slots: `head`, default. |
| `Font.astro` | One `@font-face` with a metric-matched fallback. Props `family, src, weight?, style?, preload?, descriptors?, fallback?`. Preload at most two. |
| `SiteHeader.astro` | Sticky header: wordmark (the intro's destination), inline menu when wide, a Menu button and full-screen dialog when narrow. |
| `DeltaNav.astro` | The large delta with seven links. Props `label?, lockup?, class?`. |
| `ContactForm.astro` | The form, unstyled. Classes: `.contact-form`, `.field`, `.field--half`, `.field__error`, `.contact-form__submit`, `.contact-form__note`. |
| `FooterBasics.astro` | Three links for the footer: `.lab-link`, `.intro-replay`, `.motion-toggle`. |
| `../brand/DeltaMark.astro` | The mark alone. Props `title?, draw?, class?`. Hooks `--delta-color`, `--delta-stroke` (in viewBox units; 3 is the logo weight at large size, 5 to 7 reads better small). |
| `../brand/Wordmark.astro` | The two words as outlines. Props `layout: 'inline' | 'stacked'`, `class?`. Hooks `--wm-cap` (cap height), `--wm-ink`, `--wm-accent`. |

### DeltaNav

- It sizes itself: as wide as its parent allows, at most `--delta-w` (default 40rem), and no taller
  than `--delta-h` of the screen (default 56svh). Put it in a block as wide as the page column.
- At 30rem wide or more the labels hang from the seven ends. Narrower, it is a smaller mark above
  a list of seven 44 px rows.
- Hooks: `--delta-w`, `--delta-h`, `--delta-label-size`, `--delta-number-display: block` (show 01
  to 07 above each hanging label), `--delta-color`, `--delta-stroke`.
- Hanging labels are 13.5% of the mark's width apart. Keep them short-tracked and not uppercase,
  or they will collide; the matrix test fails if any two overlap.
- Style labels through `.delta-labels a`, `.delta-label__n`, `.delta-label__t`. A label's strand
  thickens on hover, focus, and while its section is current; restyle with
  `.delta-nav:has(li[data-branch="3"] a[aria-current]) .branch-3` and so on.
- Geometry for a design that wants to draw with the mark itself: `brand/delta.ts` exports
  `branches` (path data, end points, label anchors), `VIEW`, and `stemGeometry`.

### The intro

The finished page is the default CSS. The intro is CSS scoped to `html.intro` plus `intro.ts`,
which moves the wordmark from under the mark to the header. A design does not write intro code;
it marks what should wait:

- `data-intro="late"` on each block that should fade in after the labels (everything except the
  header and the `DeltaNav`).
- Timing is set by custom properties on `:root`, in plain milliseconds: `--intro-start`,
  `--intro-draw`, `--intro-word`, `--intro-move`, `--intro-move-dur`, `--intro-labels`,
  `--intro-late`, `--intro-total` (4500 at most). A design may change them, for a shorter or
  slower intro, and may add its own `html.intro ...` animations as long as they fill backwards
  from the finished layout and end by `--intro-total`.
- The intro test looks 150 ms before `--intro-move` and expects the wordmark to have finished
  rising under the mark by then, as wide as the mark and centred on it. A shorter intro must keep
  that moment.
- When the intro ends, `html` gets `data-intro-state="done"` and the document receives an
  `intro:done` event. Start any ambient effect whenever you like; it is covered until then.
- Opening `?intro=1` replays it, `?intro=0` skips it.

### Behaviours (all initialised by the kit; a design only writes the markup)

| Behaviour | Markup |
|---|---|
| Current section | Any nav with `data-spy`: its `a[href="#id"]` gets `aria-current="location"`, and the section gets `data-current`. |
| Reveal on scroll | `data-reveal` on a block (eases up as it enters), `data-reveal="rule"` on a hairline (draws from the left). |
| Disclosure | `<li data-disclosure> <button data-disclosure-button>More</button> <div class="disclosure__panel"><div class="disclosure__inner">...</div></div> </li>`. Add `data-disclosure-group="name"` to make a set where only one is open. Open without script. |
| Menu dialog | Provided by `SiteHeader`. |
| Contact form | Provided by `ContactForm`: validates, moves focus to the first error, and says plainly that nothing was sent. |
| Ambient canvas | `import { ambient, flowField } from '../../kit/ambient'`. `ambient(canvas, draw, { fps, maxPixelRatio, onResize })` runs a loop only while the canvas is on screen, the tab is visible, and motion is allowed, and draws one still frame otherwise. The canvas is `aria-hidden="true"` and sized by CSS. |

## Budgets

Per page, gzip: HTML under 30 kB, CSS under 20 kB, JS under 30 kB, fonts under 180 kB (woff2,
latin subset only). A design that needs a library says which and why in its notes; the budget for
it is raised by hand in `tests/budget.spec.ts`. No framework runtime: plain TypeScript modules.

## Checking a design

From `website/`. While a design is being written, check it against the dev server (`npm run dev`,
port 4321), which needs no build and so does not disturb anyone else:

```
node lab/scripts/test-design.mjs <slug>
node lab/scripts/probe.mjs "/<slug>/?intro=0" 390 844 --base http://localhost:4321 --shot lab/test-results/<slug>/phone.png --full
node lab/scripts/probe.mjs "/<slug>/?intro=1" 1440 900 --base http://localhost:4321 --frames 600,1500,2600 --shot lab/test-results/<slug>/intro.png
```

`test-design.mjs` runs the intro, accessibility, and screen-size tests for that one design at
desktop and phone size. `probe.mjs` prints the scroll size, running animations, small text, the
label boxes, and anything past the right edge, and saves a screenshot (`--reduce` for reduced
motion, `--text 200` for enlarged text, `--y N` to scroll first, `--frames` for stills during the
intro).

The test of record is the built site: `npm test` builds, serves `lab/dist` on port 4322, and adds
the weight budget. Screenshots of every size are written to `lab/test-results/screens/`. Look at
them.
