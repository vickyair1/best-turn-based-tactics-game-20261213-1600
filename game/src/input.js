// Keyboard and mouse input: hover/click tiles on the canvas, cursor keys,
// Enter to confirm, Tab to cycle heroes, number keys for actions.
import { tileFromPixel } from './render-board.js';

export function attachInput(canvas, handlers) {
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const px = (event.clientX - rect.left) * (canvas.width / rect.width);
    const py = (event.clientY - rect.top) * (canvas.height / rect.height);
    handlers.onHover(tileFromPixel(px, py));
  });
  canvas.addEventListener('mouseleave', () => handlers.onHover(null));
  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const px = (event.clientX - rect.left) * (canvas.width / rect.width);
    const py = (event.clientY - rect.top) * (canvas.height / rect.height);
    const tile = tileFromPixel(px, py);
    if (tile) handlers.onTile(tile);
  });
  canvas.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    handlers.onCancel();
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    const cursorKeys = {
      ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
      a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1],
      A: [-1, 0], D: [1, 0], W: [0, -1], S: [0, 1],
    };
    if (cursorKeys[key]) {
      event.preventDefault();
      handlers.onCursor(cursorKeys[key][0], cursorKeys[key][1]);
    } else if (key === 'Enter') {
      event.preventDefault();
      handlers.onConfirm();
    } else if (key === 'Tab') {
      event.preventDefault();
      handlers.onCycle();
    } else if (key === 'Escape') handlers.onCancel();
    else if (key === '1') handlers.onAction('attack');
    else if (key === '2') handlers.onAction('ability');
    else if (key === ' ' || key === '3') {
      event.preventDefault();
      handlers.onAction('wait');
    } else if (key === 'u' || key === 'U') handlers.onAction('undo');
    else if (key === 'm' || key === 'M') handlers.onAction('mute');
    else if (key === 'r' || key === 'R') handlers.onAction('restart');
    else if (key === 'e' || key === 'E') handlers.onAction('wait');
  });
}
