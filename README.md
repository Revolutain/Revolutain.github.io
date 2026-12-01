# Alluvial Strategy design lab

Eight single-page designs for a site under the working name "Alluvial Strategy", published as
previews on johnwardsinternet.lol. Production stays on `main` and is not touched by any of this.

- Index: https://alluvium.johnwardsinternet.lol/
- A design: `https://alluvium.johnwardsinternet.lol/<slug>/`

Every design is built from the same words (`lab/src/content/site.ts`) and the same mark, and opens
the same way: the delta draws large, the wordmark moves to the top-left corner, and the seven ends
of the delta become links to the seven sections. Add `?intro=1` to an address to replay the intro
and `?intro=0` to skip it.

The previews are marked `noindex`. The contact form is not connected and says so when submitted.

## Layout of the repository

| Path | Contents |
|---|---|
| `lab/` | The design lab: an Astro site. This is what gets deployed. |
| `lab/src/content/site.ts` | All copy, once. Designs do not carry their own words. |
| `lab/src/brand/` | The delta (`delta.ts`, `DeltaMark.astro`) and the wordmark outlines. |
| `lab/src/kit/` | What the designs share: document shell, intro, delta navigation, header, tokens. See `lab/src/kit/README.md`. |
| `lab/src/designs/<slug>/` | One design: `Page.astro`, `style.css`, `script.ts`. |
| `lab/src/designs/registry.ts` | The list of designs shown on the index, and which are ready. |
| `lab/src/pages/` | `index.astro` (the index), `404.astro`, and one five-line `<slug>/index.astro` per design. |
| `lab/tests/` | Playwright tests: intro, eleven screen sizes, accessibility, weight budgets. |
| `lab/scripts/` | `trace_delta.py` and `build-wordmark.mjs` (how the mark and wordmark were made), `capture-thumbs.mjs`, `probe.mjs`. |
| `wrangler.jsonc` | Cloudflare config: static files from `lab/dist`, one hostname, no Worker script. |
| `versions/`, `versions.json`, `scripts/`, `src/index.js` | The earlier RevolutAIn previews (01 to 05) and their build. Kept for reference, no longer built or deployed. |
| `index.html`, `CNAME` | Production, as on `main`. Do not edit. |

Each design has its own page file rather than one `[slug]` route so that a page ships only its own
CSS and fonts.

## Work on it

Node 22.23 or newer (CI uses 24). From this directory:

```powershell
npm ci
npm run dev        # http://localhost:4321/
npm run build      # writes lab/dist
npm test           # builds, then runs the Playwright tests against the build
npm run thumbs     # re-takes the screenshots shown on the index, then rebuilds
```

`npm test` needs the Playwright browser once: `npx playwright install chromium`.
Full-page screenshots of every design at every tested size land in `lab/test-results/screens/`.

### Change the words

Edit `lab/src/content/site.ts`. Every design picks the change up. The copy rules and the reasons
behind the current wording are in `versions/CONTENT.md`.

### Add or change a design

Read `lab/src/kit/README.md` first. Then:

1. Build it in `lab/src/designs/<slug>/`.
2. Add `lab/src/pages/<slug>/index.astro` (copy the one for `distributary` and change the import).
3. Set `ready: true` for it in `lab/src/designs/registry.ts`.
4. `npm test`, look at the screenshots, then `npm run thumbs`.

### The mark and the wordmark

The delta is seven strokes traced from the logo render by `lab/scripts/trace_delta.py`; the result
lives in `lab/src/brand/delta.ts`. The wordmark is Montserrat Light (SIL Open Font License)
converted to outlines by `npm run build:wordmark`, with tracking solved to match the render. It is
a stand-in for previews, not a finished brand asset.

## Screen sizes

Designs are written phone first and tested at 320x568, 360x800, 390x844, 430x932, 844x390,
768x1024, 1024x768, 1280x800, 1440x900, 1920x1080, and 2560x1440 CSS pixels. At each size the tests
check that nothing scrolls sideways, the delta labels do not overlap, links are at least 44 px to
tap, and text is never under 12 px. Motion stops when the system asks for reduced motion or the
visitor uses "Pause motion" in the footer.

## Deploy

Pushing to `je-dev` runs `.github/workflows/preview.yml`: `npm ci`, then `npm run deploy`, which
builds `lab/` and publishes `lab/dist` to the Cloudflare Worker `alluvium-design-previews`. To
deploy by hand, with `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` set in the environment:

```powershell
npm run deploy
```

`npx wrangler deploy --dry-run` checks the config without publishing.

The five `alluvium-0N` hostnames used by the earlier previews are no longer in `wrangler.jsonc`.
Removing a route from the config does not delete a custom domain that already exists: remove those
five in the Cloudflare dashboard (Workers, `alluvium-design-previews`, Settings, Domains and
Routes).

## What not to do

- Never push or merge this work to `main`. GitHub Pages publishes `main` to
  https://revolutain.com.
- Do not edit root `index.html` or `CNAME`. Leaving them in place means an accidental merge of
  `je-dev` into `main` still serves the current production page.
