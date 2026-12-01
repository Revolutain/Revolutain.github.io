// Ambient canvas effects that behave: a shared animation loop plus a flow field.
//
// ambient() owns the hygiene every decorative canvas needs:
//   - it runs only while the canvas is on screen, the tab is visible, and motion is allowed;
//   - it draws about 30 times a second and caps the pixel ratio at 1.5;
//   - with motion off it draws one still frame, so the design keeps its texture;
//   - it skips itself entirely when the visitor has asked to save data.
// The canvas must be decorative: give it aria-hidden="true" and size it with CSS.

import { motionOk, onMotionChange } from './motion';

export interface AmbientFrame {
  ctx: CanvasRenderingContext2D;
  /** Canvas size in CSS pixels. */
  width: number;
  height: number;
  /** Milliseconds since the loop first ran. */
  time: number;
  /** True for the single frame drawn when motion is off. */
  still: boolean;
}

export interface AmbientOptions {
  fps?: number;
  maxPixelRatio?: number;
  /** Called after every resize, before the next frame. */
  onResize?: (frame: Omit<AmbientFrame, 'time' | 'still'>) => void;
}

export function ambient(canvas: HTMLCanvasElement, draw: (frame: AmbientFrame) => void, options: AmbientOptions = {}): () => void {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const ctx = canvas.getContext('2d');
  if (!ctx || connection?.saveData) return () => {};

  const interval = 1000 / (options.fps ?? 30);
  const maxRatio = options.maxPixelRatio ?? 1.5;
  let width = 0;
  let height = 0;
  let raf = 0;
  let last = 0;
  let started = 0;
  let visible = false;

  const fit = () => {
    const ratio = Math.min(devicePixelRatio || 1, maxRatio);
    const box = canvas.getBoundingClientRect();
    width = Math.max(1, Math.round(box.width));
    height = Math.max(1, Math.round(box.height));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    options.onResize?.({ ctx, width, height });
    if (!motionOk()) draw({ ctx, width, height, time: 0, still: true });
  };

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (now - last < interval) return;
    last = now;
    started ||= now;
    draw({ ctx, width, height, time: now - started, still: false });
  };

  const sync = () => {
    const run = visible && !document.hidden && motionOk();
    if (run && !raf) raf = requestAnimationFrame(tick);
    if (!run && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };

  const resize = new ResizeObserver(fit);
  const intersect = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  resize.observe(canvas);
  intersect.observe(canvas);
  document.addEventListener('visibilitychange', sync);
  const offMotion = onMotionChange((ok) => {
    if (!ok) draw({ ctx, width, height, time: 0, still: true });
    sync();
  });
  fit();

  return () => {
    resize.disconnect();
    intersect.disconnect();
    document.removeEventListener('visibilitychange', sync);
    offMotion();
    if (raf) cancelAnimationFrame(raf);
  };
}

export interface FlowFieldOptions {
  /** Line colour, any CSS colour. */
  color: string;
  /** Particles per 100,000 CSS pixels of canvas (default 14). */
  density?: number;
  /** Pixels a particle travels per frame (default 0.6). */
  speed?: number;
  /** 0 to 1: how strongly the field pulls downward, like water finding the sea (default 0.55). */
  fall?: number;
  lineWidth?: number;
  /** Opacity of the head of each line; the tail fades to nothing (default 0.5). */
  alpha?: number;
}

/** Points kept per trail, and frames between points. 14 points 3 frames apart is about 40 frames of tail. */
const TAIL = 14;
const STRIDE = 3;
/** Tail segments are stroked in this many groups of falling opacity. */
const BANDS = 4;

interface Particle {
  x: number;
  y: number;
  /** Past positions, newest first: x0, y0, x1, y1, ... */
  tail: Float32Array;
  age: number;
  life: number;
  /** Counts up once the particle has stopped, while its tail catches up with it. */
  settling: number;
}

/**
 * Slow drifting lines, like sediment settling through water. Particles follow a smooth angle
 * field with a downward bias and trail a short line that fades to nothing.
 *
 * The canvas is cleared and redrawn every frame and stays transparent, so it never tints the
 * ground it sits on. (Fading old frames with a translucent fill leaves a grey film, because
 * 8-bit alpha cannot fade all the way out.)
 */
export function flowField(canvas: HTMLCanvasElement, options: FlowFieldOptions): () => void {
  const { color, density = 14, speed = 0.6, fall = 0.55, lineWidth = 1, alpha = 0.5 } = options;
  let particles: Particle[] = [];
  let frame = 0;
  const seed = Math.random() * 1000;

  // A cheap smooth field: three sine waves at unrelated scales. No noise table to ship.
  const angle = (x: number, y: number, t: number) => {
    const wander =
      Math.sin(x * 0.0041 + seed + t * 0.00007) + Math.sin(y * 0.0057 - seed * 1.3) * 0.8 + Math.sin((x + y) * 0.0023 + t * 0.00011) * 0.6;
    return Math.PI / 2 + wander * (1 - fall) * 1.6;
  };

  const place = (p: Particle, width: number, height: number, anywhere: boolean) => {
    p.x = Math.random() * width;
    p.y = anywhere ? Math.random() * height : -4;
    for (let i = 0; i < TAIL; i++) {
      p.tail[i * 2] = p.x;
      p.tail[i * 2 + 1] = p.y;
    }
    p.age = 0;
    p.life = 160 + Math.random() * 260;
    p.settling = 0;
    return p;
  };

  const populate = (width: number, height: number) => {
    const phone = width < 600;
    const count = Math.round(((width * height) / 100000) * density * (phone ? 0.6 : 1));
    particles = Array.from({ length: Math.max(24, Math.min(count, 420)) }, () =>
      place({ x: 0, y: 0, tail: new Float32Array(TAIL * 2), age: 0, life: 0, settling: 0 }, width, height, true),
    );
  };

  /** Stroke every trail, newest band first, each band fainter than the last. */
  const paint = (ctx: CanvasRenderingContext2D, peak: number) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    const per = (TAIL - 1) / BANDS;
    for (let band = 0; band < BANDS; band++) {
      const from = Math.round(band * per);
      const to = Math.round((band + 1) * per);
      ctx.globalAlpha = peak * (1 - band / BANDS);
      ctx.beginPath();
      for (const p of particles) {
        if (band === 0) {
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.tail[0], p.tail[1]);
        } else {
          ctx.moveTo(p.tail[from * 2], p.tail[from * 2 + 1]);
        }
        for (let i = from + 1; i <= to; i++) ctx.lineTo(p.tail[i * 2], p.tail[i * 2 + 1]);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };

  return ambient(
    canvas,
    ({ ctx, width, height, time, still }) => {
      ctx.clearRect(0, 0, width, height);
      if (still) {
        // One quiet frame: walk each particle along the field once, so the texture is there
        // without anything moving.
        for (const p of particles) {
          let { x, y } = p;
          for (let i = TAIL - 1; i >= 0; i--) {
            p.tail[i * 2] = x;
            p.tail[i * 2 + 1] = y;
            const a = angle(x, y, 0);
            x += Math.cos(a) * speed * 2 * STRIDE;
            y += Math.sin(a) * speed * 2 * STRIDE;
          }
          p.x = x;
          p.y = y;
        }
        paint(ctx, alpha * 0.7);
        return;
      }

      frame++;
      const record = frame % STRIDE === 0;
      for (const p of particles) {
        if (!p.settling) {
          const a = angle(p.x, p.y, time);
          p.x += Math.cos(a) * speed * 2;
          p.y += Math.sin(a) * speed * 2;
          p.age++;
          if (p.age > p.life || p.y > height + 4 || p.x < -4 || p.x > width + 4) p.settling = 1;
        }
        if (record) {
          p.tail.copyWithin(2, 0, (TAIL - 1) * 2);
          p.tail[0] = p.x;
          p.tail[1] = p.y;
          // A stopped particle waits for its tail to arrive, then starts again from the top.
          if (p.settling && ++p.settling > TAIL + 1) place(p, width, height, false);
        }
      }
      paint(ctx, alpha);
    },
    {
      onResize: ({ width, height }) => populate(width, height),
    },
  );
}

