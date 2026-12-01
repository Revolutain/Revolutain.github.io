// Lamplit: the lamp.
//
// The lamp is one fixed layer placed by two custom properties, --lx and --ly. Without script, or
// with motion off, they are unset and the lamp rests where the stylesheet hangs it.
//
// With motion on there are two states:
//   drifting   no pointer to follow: the stylesheet swings the beam on two slow animations while
//              this module eases the lamp back to its resting place underneath them;
//   following  a mouse has moved or a finger has touched down: the swing stops where it is, and
//              the lamp eases to the pointer. The loop ends when it arrives.
// A touch is followed and then, after a pause, the drift resumes. A mouse is followed until it
// leaves the window.
import { motionOk, onMotionChange } from '../../kit/motion';

/** Time constants of the ease, in ms: a gentle lag behind the pointer, a slow glide home. */
const FOLLOW = 210;
const SETTLE = 2600;
/** How long the lamp stays where a finger left it, and how soon after a mouse leaves it drifts. */
const AFTER_TOUCH = 6500;
const AFTER_LEAVE = 1400;

function initLamp(lamp: HTMLElement, beam: HTMLElement): void {
  let x = 0;
  let y = 0;
  let targetX = 0;
  let targetY = 0;
  let tau = FOLLOW;
  let raf = 0;
  let last = 0;
  let timer = 0;
  /** True once this module has taken the lamp from the stylesheet. */
  let held = false;

  const rest = (): { x: number; y: number } => {
    const style = getComputedStyle(lamp);
    const fx = parseFloat(style.getPropertyValue('--rest-x')) || 0.4;
    const fy = parseFloat(style.getPropertyValue('--rest-y')) || 0.24;
    return { x: innerWidth * fx, y: innerHeight * fy };
  };

  const write = (): void => {
    lamp.style.setProperty('--lx', `${x.toFixed(1)}px`);
    lamp.style.setProperty('--ly', `${y.toFixed(1)}px`);
  };

  const take = (): void => {
    if (held) return;
    ({ x, y } = rest());
    held = true;
  };

  /** How far the drift has carried the beam from the lamp, in px. */
  const swing = (): { dx: number; dy: number } => {
    const style = getComputedStyle(beam);
    const moved = style.translate === 'none' ? [] : style.translate.split(' ').map(parseFloat);
    const matrix = new DOMMatrixReadOnly(style.transform);
    return { dx: (moved[0] || 0) + matrix.e, dy: (moved[1] || 0) + matrix.f };
  };

  const step = (now: number): void => {
    raf = 0;
    const k = 1 - Math.exp(-Math.min(now - last, 50) / tau);
    last = now;
    x += (targetX - x) * k;
    y += (targetY - y) * k;
    const arrived = Math.abs(targetX - x) < 0.3 && Math.abs(targetY - y) < 0.3;
    if (arrived) {
      x = targetX;
      y = targetY;
    }
    write();
    if (!arrived) raf = requestAnimationFrame(step);
  };

  const run = (): void => {
    if (raf || document.hidden || !motionOk()) return;
    last = performance.now();
    raf = requestAnimationFrame(step);
  };

  const halt = (): void => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };

  const drift = (): void => {
    take();
    ({ x: targetX, y: targetY } = rest());
    tau = SETTLE;
    lamp.toggleAttribute('data-drift', true);
    run();
  };

  const follow = (px: number, py: number): void => {
    if (!motionOk()) return;
    clearTimeout(timer);
    take();
    if (lamp.hasAttribute('data-drift')) {
      // Fold the swing into the lamp's own position, so stopping it does not move the light.
      const { dx, dy } = swing();
      x += dx;
      y += dy;
      lamp.removeAttribute('data-drift');
      write();
    }
    targetX = px;
    targetY = py;
    tau = FOLLOW;
    run();
  };

  const driftAfter = (ms: number): void => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (motionOk()) drift();
    }, ms);
  };

  /** Back to the stylesheet: the lamp at rest. */
  const release = (): void => {
    clearTimeout(timer);
    halt();
    held = false;
    lamp.removeAttribute('data-drift');
    lamp.style.removeProperty('--lx');
    lamp.style.removeProperty('--ly');
  };

  const passive = { passive: true } as const;
  addEventListener(
    'pointermove',
    (event) => {
      follow(event.clientX, event.clientY);
      if (event.pointerType === 'touch') driftAfter(AFTER_TOUCH);
    },
    passive,
  );
  addEventListener(
    'pointerdown',
    (event) => {
      if (event.pointerType !== 'touch') return;
      follow(event.clientX, event.clientY);
      driftAfter(AFTER_TOUCH);
    },
    passive,
  );
  document.documentElement.addEventListener('pointerleave', (event) => {
    if (event.pointerType !== 'touch' && held) driftAfter(AFTER_LEAVE);
  });
  addEventListener(
    'resize',
    () => {
      // The resting place is a share of the screen, so it moves when the screen changes.
      if (!held || !lamp.hasAttribute('data-drift')) return;
      ({ x: targetX, y: targetY } = rest());
      run();
    },
    passive,
  );
  document.addEventListener('visibilitychange', () => {
    lamp.toggleAttribute('data-asleep', document.hidden);
    if (document.hidden) halt();
    else if (held) run();
  });
  onMotionChange((ok) => (ok ? drift() : release()));

  if (motionOk()) drift();
}

const lamp = document.querySelector<HTMLElement>('[data-lamp]');
const beam = lamp?.querySelector<HTMLElement>('[data-lamp-beam]');
if (lamp && beam) initLamp(lamp, beam);
