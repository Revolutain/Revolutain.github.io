// Distributary: sediment drifting behind the opening screen.
import { flowField } from '../../kit/ambient';

const canvas = document.querySelector<HTMLCanvasElement>('[data-flow]');
if (canvas) {
  const styles = getComputedStyle(document.documentElement);
  flowField(canvas, {
    color: styles.getPropertyValue('--silt').trim() || '#b9a88f',
    density: 12,
    speed: 0.45,
    alpha: 0.7,
  });
}
