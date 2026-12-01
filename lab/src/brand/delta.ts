// The delta mark: seven strands leaving one stem.
//
// Geometry is fitted to the logo render by lab/scripts/trace_delta.py (mean error under one
// source pixel). Strands are indexed left to right, so index 3 is the centre stem. Each arc
// leaves the stem travelling straight down and arrives at its end travelling straight down.

export const VIEW = { w: 440, h: 433 } as const;

const STEM_X = 220;
const STEM_TOP = 10;
const STEM_BOTTOM = 423.3;

interface ArcSpec {
  /** Height on the stem where the arc leaves it. */
  fork: number;
  /** Distance of the end from the stem. */
  reach: number;
  endY: number;
  /** Control point offsets along the two vertical tangents. */
  out: number;
  into: number;
}

// Outer, middle, inner.
const ARCS: ArcSpec[] = [
  { fork: 138.7, reach: 210, endY: 387.3, out: 91, into: 128 },
  { fork: 186.7, reach: 150.4, endY: 399.3, out: 59, into: 108 },
  { fork: 227.7, reach: 85.4, endY: 413.6, out: 38, into: 108 },
];

export interface Branch {
  /** 0 to 6, left to right. */
  index: number;
  d: string;
  end: { x: number; y: number };
  /** End point as percentages of the viewBox, for placing a label over the mark. */
  anchor: { x: number; y: number };
  /** Draw timing as fractions of the stem's draw duration. */
  delay: number;
  duration: number;
  isStem: boolean;
}

const r1 = (n: number) => Math.round(n * 10) / 10;

function arcPoints(a: ArcSpec, side: -1 | 1) {
  const ex = STEM_X + side * a.reach;
  return {
    p0: [STEM_X, a.fork],
    c1: [STEM_X, a.fork + a.out],
    c2: [ex, a.endY - a.into],
    p3: [ex, a.endY],
  } as const;
}

function arcLength(a: ArcSpec): number {
  const { p0, c1, c2, p3 } = arcPoints(a, -1);
  let length = 0;
  let prev = p0 as readonly number[];
  for (let i = 1; i <= 64; i++) {
    const t = i / 64;
    const u = 1 - t;
    const x = u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0];
    const y = u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1];
    length += Math.hypot(x - prev[0], y - prev[1]);
    prev = [x, y];
  }
  return length;
}

/** Easing of the stem's draw. Arcs start when the eased stem reaches their fork. */
export const STEM_EASE = [0.35, 0.1, 0.45, 1] as const;

/** Fraction of the duration at which cubic-bezier(x1, y1, x2, y2) reaches the given progress. */
function timeAtProgress(progress: number, [x1, y1, x2, y2]: readonly number[]): number {
  const coord = (t: number, a: number, b: number) => 3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (coord(mid, y1, y2) < progress) lo = mid;
    else hi = mid;
  }
  return coord((lo + hi) / 2, x1, x2);
}

const STEM_LENGTH = STEM_BOTTOM - STEM_TOP;

function arcBranch(a: ArcSpec, side: -1 | 1, index: number): Branch {
  const { p0, c1, c2, p3 } = arcPoints(a, side);
  const forkProgress = (a.fork - STEM_TOP) / STEM_LENGTH;
  return {
    index,
    d: `M${r1(p0[0])} ${r1(p0[1])}C${r1(c1[0])} ${r1(c1[1])} ${r1(c2[0])} ${r1(c2[1])} ${r1(p3[0])} ${r1(p3[1])}`,
    end: { x: r1(p3[0]), y: r1(p3[1]) },
    anchor: { x: r1((p3[0] / VIEW.w) * 100), y: r1((p3[1] / VIEW.h) * 100) },
    delay: Math.round(timeAtProgress(forkProgress, STEM_EASE) * 1000) / 1000,
    // Arcs travel a little faster than the stem so the whole fan lands together.
    duration: Math.round((arcLength(a) / STEM_LENGTH) * 0.85 * 1000) / 1000,
    isStem: false,
  };
}

const stem: Branch = {
  index: 3,
  d: `M${STEM_X} ${STEM_TOP}V${STEM_BOTTOM}`,
  end: { x: STEM_X, y: STEM_BOTTOM },
  anchor: { x: r1((STEM_X / VIEW.w) * 100), y: r1((STEM_BOTTOM / VIEW.h) * 100) },
  delay: 0,
  duration: 1,
  isStem: true,
};

/** The seven strands, left to right. */
export const branches: Branch[] = [
  arcBranch(ARCS[0], -1, 0),
  arcBranch(ARCS[1], -1, 1),
  arcBranch(ARCS[2], -1, 2),
  stem,
  arcBranch(ARCS[2], 1, 4),
  arcBranch(ARCS[1], 1, 5),
  arcBranch(ARCS[0], 1, 6),
];

/** Where the stem sits and where each arc leaves it, for designs that extend the mark. */
export const stemGeometry = {
  x: STEM_X,
  top: STEM_TOP,
  bottom: STEM_BOTTOM,
  forks: ARCS.map((a) => a.fork),
} as const;

/**
 * The wordmark's place under the mark in the logo lockup, measured from the render and expressed
 * against the mark's viewBox. The intro starts the wordmark here before it moves to the header.
 */
export const lockup = {
  /** Gap between the bottom of the viewBox and the top of ALLUVIAL, as a share of viewBox height. */
  gap: 0.094,
  /** Width of ALLUVIAL as a share of viewBox width. */
  width: 1.329,
  /** STRATEGY: width as a share of ALLUVIAL, and the gap above it as a share of ALLUVIAL's width. */
  secondWidth: 0.404,
  secondGap: 0.068,
} as const;
