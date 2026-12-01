// GLOWTIDE — keyboard + mouse input, one object the world reads.
// Arrows/WASD steer, Space or click dashes, Enter starts, R restarts,
// P pauses, M mutes. Mouse steering follows the pointer when it moves.

export function createInput(canvas) {
  const keys = new Set();
  const state = {
    mouseX: 640,
    mouseY: 360,
    mouseDown: false,
    mouseMoved: false,
    pressed: new Set(),
  };

  function keyName(e) {
    return e.key.length === 1 ? e.key.toLowerCase() : e.key;
  }

  window.addEventListener('keydown', (e) => {
    const k = keyName(e);
    if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
    if (!e.repeat) state.pressed.add(k);
    keys.add(k);
  });
  window.addEventListener('keyup', (e) => keys.delete(keyName(e)));
  window.addEventListener('blur', () => keys.clear());

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    state.mouseX = ((e.clientX - rect.left) / rect.width) * 1280;
    state.mouseY = ((e.clientY - rect.top) / rect.height) * 720;
    state.mouseMoved = true;
  });
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    state.mouseDown = true;
    state.pressed.add('click');
  });
  window.addEventListener('pointerup', () => {
    state.mouseDown = false;
  });

  return {
    get axis() {
      let x = 0;
      let y = 0;
      if (keys.has('ArrowLeft') || keys.has('a')) x -= 1;
      if (keys.has('ArrowRight') || keys.has('d')) x += 1;
      if (keys.has('ArrowUp') || keys.has('w')) y -= 1;
      if (keys.has('ArrowDown') || keys.has('s')) y += 1;
      if (x !== 0 && y !== 0) {
        x *= Math.SQRT1_2;
        y *= Math.SQRT1_2;
      }
      return { x, y };
    },
    get usingMouse() {
      return state.mouseMoved && !keys.has('ArrowUp') && !keys.has('ArrowDown') && !keys.has('ArrowLeft') && !keys.has('ArrowRight') && !keys.has('w') && !keys.has('a') && !keys.has('s') && !keys.has('d');
    },
    get mouse() {
      return { x: state.mouseX, y: state.mouseY, down: state.mouseDown };
    },
    wasPressed(name) {
      return state.pressed.has(name);
    },
    consumePressed() {
      state.pressed.clear();
    },
  };
}
