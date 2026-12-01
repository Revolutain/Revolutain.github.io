"""Fit the seven delta paths to the logo render and report the error.

Isolates the oxblood line work of the mark (everything red above the blank band
that separates it from the STRATEGY lettering) and fits one cubic Bezier per
arc; the stem is a straight line. Each arc leaves the stem travelling straight
down and arrives at its end travelling straight down, so only three numbers are
free per arc: the fork height and how far each control point sits along its
vertical tangent. The right-hand arcs mirror the left-hand ones.

Usage (from website/):
    python lab/scripts/trace_delta.py <logo render .jpg> [overlay.png]

Prints the fitted paths in the mark's own viewBox, ready to paste into
lab/src/brand/delta.ts, with the mean and worst distance in source pixels
between each fitted curve and the nearest drawn pixel. With a second argument
it writes an overlay (fitted paths in blue over the render) for a visual check.
Needs Pillow and numpy.
"""
from __future__ import annotations

import sys

import numpy as np
from PIL import Image, ImageDraw

PAD = 10  # viewBox padding around the mark, in viewBox units
UNITS_PER_WIDTH = 1024.0  # viewBox units are pixels of a 1024-wide render


def red_mask(img: Image.Image) -> np.ndarray:
    a = np.asarray(img.convert("RGB")).astype(np.int32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mask = (r > 110) & (r - g > 60) & (r - b > 60)
    rows = np.nonzero(mask.any(1))[0]
    # The mark ends at the first blank band of 20 or more rows.
    for a0, b0 in zip(rows, rows[1:]):
        if b0 - a0 >= 20:
            mask[b0:, :] = False
            break
    return mask


def bezier(p0, c1, c2, p3, n=200):
    t = np.linspace(0.0, 1.0, n)[:, None]
    return ((1 - t) ** 3) * p0 + 3 * ((1 - t) ** 2) * t * c1 + 3 * (1 - t) * (t ** 2) * c2 + (t ** 3) * p3


def find_ends(mask: np.ndarray, floor_y: float):
    """Lowest drawn pixel of each strand, left to right."""
    w = mask.shape[1]
    lowest = np.full(w, -1)
    for x in range(w):
        ys = np.nonzero(mask[:, x])[0]
        if ys.size:
            lowest[x] = ys.max()
    xs = np.nonzero(lowest > floor_y)[0]
    groups, start = [], xs[0]
    for a, b in zip(xs, xs[1:]):
        if b - a > 6:
            groups.append((start, a))
            start = b
    groups.append((start, xs[-1]))
    ends = []
    for g0, g1 in groups:
        seg = lowest[g0:g1 + 1]
        y = seg.max()
        cols = np.nonzero(seg >= y - 1)[0] + g0
        ends.append((float(cols.mean()), float(y)))
    return ends


def distance_map(pts: np.ndarray, shape: tuple[int, int]) -> np.ndarray:
    """Distance from every pixel to the nearest drawn pixel (brute force, in row chunks)."""
    h, w = shape
    out = np.empty((h, w), dtype=np.float32)
    px = pts[:, 0].astype(np.float32)[None, None, :]
    py = pts[:, 1].astype(np.float32)[None, None, :]
    gx = np.arange(w, dtype=np.float32)[None, :, None]
    for y0 in range(0, h, 16):
        gy = np.arange(y0, min(h, y0 + 16), dtype=np.float32)[:, None, None]
        out[y0:y0 + 16] = np.sqrt(((gx - px) ** 2 + (gy - py) ** 2).min(2))
    return out


def fit_arc(dist: np.ndarray, stem_x: float, fork_y: float, end: tuple[float, float], scale: float):
    """Search the two tangent lengths that minimise curve-to-pixel distance."""
    p0 = np.array([stem_x, fork_y])
    p3 = np.array(end)
    h, w = dist.shape

    def err(a, b):
        curve = bezier(p0, p0 + [0, a], p3 - [0, b], p3, 160)
        cx = np.clip(np.rint(curve[:, 0]).astype(int), 0, w - 1)
        cy = np.clip(np.rint(curve[:, 1]).astype(int), 0, h - 1)
        d = dist[cy, cx]
        return float(d.mean()), float(d.max())

    best = (1e9, 0.0, 0.0)
    for a in np.arange(10, 260, 10) * scale:
        for b in np.arange(10, 340, 10) * scale:
            e, _ = err(a, b)
            if e < best[0]:
                best = (e, a, b)
    _, a0, b0 = best
    for a in np.arange(a0 - 10 * scale, a0 + 10.5 * scale, scale):
        for b in np.arange(b0 - 10 * scale, b0 + 10.5 * scale, scale):
            e, _ = err(a, b)
            if e < best[0]:
                best = (e, a, b)
    e, a, b = best
    return a, b, e, err(a, b)[1]


def main() -> int:
    if len(sys.argv) < 2:
        print(__doc__)
        return 1
    img = Image.open(sys.argv[1])
    scale = img.size[0] / UNITS_PER_WIDTH
    mask = red_mask(img)
    ys, xs = np.nonzero(mask)
    print(f"image {img.size}, scale {scale:g}, mark bbox x {xs.min()}..{xs.max()} y {ys.min()}..{ys.max()}")

    stem_x = float(np.argmax(mask.sum(0)))
    band = mask[:, int(stem_x) - 2:int(stem_x) + 3].any(1)
    stem_rows = np.nonzero(band)[0]
    stem_top, stem_bottom = float(stem_rows.min()), float(stem_rows.max())
    print(f"stem x {stem_x} y {stem_top}..{stem_bottom}")

    ends = find_ends(mask, ys.max() - 60 * scale)
    print("ends:", [(round(x, 1), round(y, 1)) for x, y in ends])
    left = [e for e in ends if e[0] < stem_x - 20 * scale]
    right = [e for e in ends if e[0] > stem_x + 20 * scale]
    if len(left) != 3 or len(right) != 3:
        print("expected three ends each side; adjust thresholds")
        return 1

    # Symmetrise: average each left end with its mirrored right partner.
    sym = []
    for (lx, ly), (rx, ry) in zip(left, right[::-1]):
        sym.append((((stem_x - lx) + (rx - stem_x)) / 2, (ly + ry) / 2))

    pts = np.stack([xs, ys], 1).astype(float)
    pts = pts[pts[:, 0] < stem_x - 4 * scale]  # left side, clear of the stem
    dist = distance_map(pts, (mask.shape[0], int(stem_x) + 1))

    off_x = stem_x - (max(h for h, _ in sym) + PAD * scale)
    off_y = stem_top - PAD * scale

    def vx(x):
        return round((x - off_x) / scale, 1)

    def vy(y):
        return round((y - off_y) / scale, 1)

    results = []
    for (half, end_y), guess in zip(sym, [180.0, 240.0, 285.0]):
        end = (stem_x - half, end_y)
        best = None
        for fork_y in np.arange(guess - 24, guess + 24.5, 2) * scale:
            a, b, e, emax = fit_arc(dist, stem_x, fork_y, end, scale)
            if best is None or e < best[3]:
                best = (fork_y, a, b, e, emax)
        results.append((half, end_y, best))
        print(f"arc half-width {half / scale:.1f}: fork y {best[0] / scale:.1f}, mean err {best[3]:.2f} px, worst {best[4]:.2f} px (source pixels)")

    width = round((2 * max(h for h, _ in sym)) / scale + 2 * PAD)
    height = round((stem_bottom - stem_top) / scale + 2 * PAD)
    print(f"\n// delta.ts: viewBox 0 0 {width} {height}")
    print(f"stem   M{vx(stem_x):g} {vy(stem_top):g}V{vy(stem_bottom):g}")
    for half, end_y, (fork_y, a, b, _, _) in results:
        for side, name in ((-1, "left "), (1, "right")):
            ex = stem_x + side * half
            print(
                f"{name}  M{vx(stem_x):g} {vy(fork_y):g}"
                f"C{vx(stem_x):g} {vy(fork_y + a):g} {vx(ex):g} {vy(end_y - b):g} {vx(ex):g} {vy(end_y):g}"
            )

    if len(sys.argv) > 2:
        over = img.convert("RGB").copy()
        draw = ImageDraw.Draw(over)
        draw.line([(stem_x, stem_top), (stem_x, stem_bottom)], fill=(0, 90, 255), width=1)
        for half, end_y, (fork_y, a, b, _, _) in results:
            for side in (-1, 1):
                p0 = np.array([stem_x, fork_y])
                p3 = np.array([stem_x + side * half, end_y])
                curve = bezier(p0, p0 + [0, a], p3 - [0, b], p3, 300)
                draw.line([tuple(p) for p in curve], fill=(0, 90, 255), width=1)
        box = (int(xs.min() - 30), int(ys.min() - 20), int(xs.max() + 30), int(ys.max() + 20))
        over.crop(box).resize(((box[2] - box[0]) * 2, (box[3] - box[1]) * 2), Image.LANCZOS).save(sys.argv[2])
        print("overlay written to", sys.argv[2])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
