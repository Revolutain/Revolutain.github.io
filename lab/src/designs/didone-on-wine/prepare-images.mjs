// One-off image preparation for Didone on Wine. Not part of the build.
//
//   node lab/src/designs/didone-on-wine/prepare-images.mjs [--preview]
//
// Reads the public-domain originals (see lab/public/img/didone-on-wine/CREDITS.md) from
// %TEMP%/didone-src/ (or the folder named by DIDONE_SRC), crops them, repaints them in the
// design's four colours, and writes AVIF and JPEG at several widths to
// lab/public/img/didone-on-wine/, plus images.json beside this file for Page.astro.
//
// The repaint is a two-ramp tint, not a filter: each pixel is read as water (blue leads) or land
// and sediment (anything else), then its lightness is mapped onto a ramp. Water runs from near
// black through river blue to pale; land runs from dark wine through blush to stone. Pixels with
// no data (the black corners of a rotated swath) become the wine ground itself, so a plate with
// a slanted edge sits straight on the page.
//
// Two finishes:
//   plate  the full ramp, for images shown on their own with the caption beside them;
//   low    the same picture on darker ramps that stop near a relative luminance of LOW_CAP, for
//          the two full-bleed images that carry type (see SHADE below for the guarantee).
// With --preview it writes one 1100 px JPEG per image to <source>/preview-out/ and nothing else.
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const SRC = process.env.DIDONE_SRC ?? join(tmpdir(), 'didone-src');
const OUT = fileURLToPath(new URL('../../../public/img/didone-on-wine/', import.meta.url));
const MANIFEST = fileURLToPath(new URL('./images.json', import.meta.url));
const preview = process.argv.includes('--preview');

const LOW_CAP = 0.12;
// Lossy coding rings at hard edges, so single decoded pixels pass LOW_CAP. The page therefore
// also lays a wine shade of at least SHADE over a low image wherever type sits (style.css,
// --shade). The script reports the brightest decoded pixel of every file and the contrast of
// stone text on that pixel, taken as a neutral grey, under the shade. It must stay above 4.5.
const SHADE = 0.5;
const STONE = [239, 234, 227];

const WINE = [58, 17, 24];
const RAMPS = {
  plate: {
    water: [
      [0, [17, 8, 22]],
      [0.2, [19, 34, 82]],
      [0.45, [26, 68, 137]],
      [0.78, [128, 152, 196]],
      [1, [239, 234, 227]],
    ],
    land: [
      [0, [34, 9, 14]],
      [0.28, [92, 36, 44]],
      [0.58, [184, 132, 128]],
      [0.84, [232, 201, 194]],
      [1, [239, 234, 227]],
    ],
  },
  // The low finish stops at a dusk rose and a quiet river blue, both under LOW_CAP.
  low: {
    water: [
      [0, [17, 8, 22]],
      [0.35, [20, 36, 84]],
      [0.75, [26, 68, 137]],
      [1, [44, 84, 150]],
    ],
    land: [
      [0, [40, 11, 17]],
      [0.4, [88, 44, 52]],
      [1, [124, 86, 90]],
    ],
  },
};

/**
 * Each job: source file, crop as fractions of the source (x, y, w, h), finish, output widths.
 * `levels` stretches lightness between two points before the ramps; `water` and `land` are gammas
 * for each ramp (above 1 darkens); `mode: 'true'` is for true-colour scenes.
 */
const jobs = [
  // The cover, wide and tall crops of the same scene (ASTER, 24 May 2001).
  { name: 'cover-wide', file: 'aster-2001.jpg', crop: [0.02, 0.2, 0.96, 0.6], finish: 'low', widths: [1024, 1600, 2400], levels: [0.05, 0.95], water: 2.1, land: 0.6 },
  { name: 'cover-tall', file: 'aster-2001.jpg', crop: [0.22, 0.1, 0.62, 0.88], finish: 'low', widths: [640, 1024, 1600], levels: [0.05, 0.95], water: 2.1, land: 0.6 },
  // The rail, in date order.
  { name: 'plate-1976', file: 'landsat-1976.jpg', crop: [0.1, 0, 0.8, 1], finish: 'plate', widths: [480, 800, 1200], levels: [0.06, 0.8], water: 0.85, land: 0.7 },
  { name: 'plate-1984', file: 'waxlake-1984.jpg', crop: [0, 0, 1, 1], finish: 'plate', widths: [640, 1024, 1600], levels: [0.08, 0.9], water: 0.9, land: 1 },
  { name: 'plate-2001', file: 'aster-2001.jpg', crop: [0.27, 0.13, 0.66, 0.776], finish: 'plate', widths: [640, 1024, 1400], levels: [0.05, 0.95], water: 2.1, land: 0.6, avif: 44, jpeg: 62 },
  { name: 'plate-2014', file: 'waxlake-2014.jpg', crop: [0, 0, 1, 1], finish: 'plate', widths: [640, 1024, 1600], levels: [0.08, 0.9], water: 0.8, land: 1 },
  { name: 'plate-2020', file: 'barataria-2020.jpg', crop: [0.3, 0, 0.5333, 1], finish: 'plate', widths: [640, 1024, 1348], levels: [0.06, 0.8], water: 0.9, land: 0.9 },
  // The second full-bleed image (Landsat 8, 2 October 2020), wide and tall.
  { name: 'bay-wide', file: 'barataria-2020.jpg', crop: [0, 0.12, 1, 0.76], finish: 'low', widths: [1024, 1600, 2400], levels: [0.06, 0.8], water: 1, land: 1.1 },
  { name: 'bay-tall', file: 'barataria-2020.jpg', crop: [0.2, 0, 0.5333, 1], finish: 'low', widths: [640, 1024, 1348], levels: [0.06, 0.8], water: 1, land: 1.1 },
];

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const ramp = (stops, y, out) => {
  let i = 1;
  while (i < stops.length - 1 && y > stops[i][0]) i++;
  const [y0, c0] = stops[i - 1];
  const [y1, c1] = stops[i];
  const t = Math.min(1, Math.max(0, (y - y0) / (y1 - y0)));
  out[0] = c0[0] + (c1[0] - c0[0]) * t;
  out[1] = c0[1] + (c1[1] - c0[1]) * t;
  out[2] = c0[2] + (c1[2] - c0[2]) * t;
};
const toLinear = new Float64Array(256).map((_, v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
const toSrgb = (l) => 255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * l ** (1 / 2.4) - 0.055);
const luminance = (r, g, b) => 0.2126 * toLinear[r] + 0.7152 * toLinear[g] + 0.0722 * toLinear[b];

/** Repaint an RGB buffer in place. */
function repaint(data, { finish, levels, water: waterGamma = 1, land: landGamma = 1, mode = 'false' }) {
  const ramps = RAMPS[finish];
  const water = [0, 0, 0];
  const land = [0, 0, 0];
  const [lo, hi] = levels;
  const guard = LOW_CAP * 0.94;
  for (let i = 0; i < data.length; i += 3) {
    const r = data[i] / 255;
    const g = data[i + 1] / 255;
    const b = data[i + 2] / 255;
    const raw = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const y = Math.min(1, Math.max(0, (raw - lo) / (hi - lo)));
    // Water: blue leads red clearly and is not far behind green.
    let w = smooth(0.02, 0.16, b - r) * smooth(-0.1, 0.02, b - g);
    // In a true-colour scene, water carrying sediment is pale and tan, not blue: anything light
    // that is not green counts as water too.
    if (mode === 'true') w = Math.max(w, smooth(0.36, 0.5, raw) * (1 - smooth(0, 0.06, g - r)));
    ramp(ramps.water, y ** waterGamma, water);
    ramp(ramps.land, y ** landGamma, land);
    let R = land[0] + (water[0] - land[0]) * w;
    let G = land[1] + (water[1] - land[1]) * w;
    let B = land[2] + (water[2] - land[2]) * w;

    if (finish === 'low') {
      // A guard under the ramps: nothing leaves brighter than the cap, whatever the mix.
      const lum = luminance(Math.round(R), Math.round(G), Math.round(B));
      if (lum > guard) {
        const k = guard / lum;
        R = toSrgb(toLinear[Math.round(R)] * k);
        G = toSrgb(toLinear[Math.round(G)] * k);
        B = toSrgb(toLinear[Math.round(B)] * k);
      }
    }

    // No data: black on every channel.
    const blank = 1 - smooth(0.035, 0.09, Math.max(r, g, b));
    data[i] = Math.round(R + (WINE[0] - R) * blank);
    data[i + 1] = Math.round(G + (WINE[1] - G) * blank);
    data[i + 2] = Math.round(B + (WINE[2] - B) * blank);
  }
}

async function brightest(file) {
  const { data } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let max = 0;
  for (let i = 0; i < data.length; i += 3) max = Math.max(max, luminance(data[i], data[i + 1], data[i + 2]));
  return max;
}

/** Contrast of stone text on a grey of the given luminance seen through the wine shade. */
function contrastUnderShade(peak) {
  const grey = toSrgb(peak);
  const mixed = WINE.map((c) => Math.round(c * SHADE + grey * (1 - SHADE)));
  return (luminance(...STONE) + 0.05) / (luminance(...mixed) + 0.05);
}

mkdirSync(preview ? join(SRC, 'preview-out') : OUT, { recursive: true });
const manifest = {};

for (const job of jobs) {
  const source = sharp(join(SRC, job.file));
  const meta = await source.metadata();
  const [cx, cy, cw, ch] = job.crop;
  const region = {
    left: Math.round(cx * meta.width),
    top: Math.round(cy * meta.height),
    width: Math.min(meta.width - Math.round(cx * meta.width), Math.round(cw * meta.width)),
    height: Math.min(meta.height - Math.round(cy * meta.height), Math.round(ch * meta.height)),
  };
  const widths = preview ? [1100] : job.widths;
  const entry = { width: 0, height: 0, finish: job.finish, widths: [], bytes: {} };

  for (const width of widths) {
    const w = Math.min(width, region.width);
    const { data, info } = await source.clone().extract(region).resize({ width: w, kernel: 'lanczos3' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    repaint(data, job);
    const painted = sharp(data, { raw: { width: info.width, height: info.height, channels: 3 } });
    if (preview) {
      await painted.jpeg({ quality: 82 }).toFile(join(SRC, 'preview-out', `${job.name}.jpg`));
      console.log(job.name, `${info.width}x${info.height}`);
      continue;
    }
    const base = join(OUT, `${job.name}-${w}`);
    const low = job.finish === 'low';
    await painted.clone().avif({ quality: job.avif ?? (low ? 46 : 50), effort: 6, chromaSubsampling: '4:4:4' }).toFile(`${base}.avif`);
    await painted.clone().jpeg({ quality: job.jpeg ?? (low ? 66 : 70), mozjpeg: true, chromaSubsampling: '4:2:0' }).toFile(`${base}.jpg`);
    entry.widths.push(w);
    entry.bytes[w] = { avif: statSync(`${base}.avif`).size, jpg: statSync(`${base}.jpg`).size };
    if (w === Math.max(...job.widths.map((x) => Math.min(x, region.width)))) {
      entry.width = info.width;
      entry.height = info.height;
    }
    let note = '';
    if (low) {
      const peak = Math.max(await brightest(`${base}.avif`), await brightest(`${base}.jpg`));
      const ratio = contrastUnderShade(peak);
      note = `, brightest pixel ${peak.toFixed(3)}, stone under the shade ${ratio.toFixed(1)}:1${ratio < 4.5 ? '  TOO LOW' : ''}`;
      entry.peak = Math.max(entry.peak ?? 0, Math.round(peak * 1000) / 1000);
      entry.contrast = Math.min(entry.contrast ?? 99, Math.round(ratio * 10) / 10);
    }
    console.log(`${job.name}-${w}: ${info.width}x${info.height}, avif ${(entry.bytes[w].avif / 1024).toFixed(0)} kB, jpg ${(entry.bytes[w].jpg / 1024).toFixed(0)} kB${note}`);
  }
  if (!preview) manifest[job.name] = entry;
}

if (!preview) {
  writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`wrote ${MANIFEST}`);
}
