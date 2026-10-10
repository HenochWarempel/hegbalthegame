const keys = new Set();
const justPressed = new Set();
const justReleased = new Set();

const mouse = { x: 0, y: 0 };
const mouseButtons = new Set();
const mousePressed = new Set();
const mouseReleased = new Set();
const downOnTarget = new Set(); // buttons whose press began on the game canvas
let usingMouse = false;
let target = null;

// Normalise to a layout-independent code; also accept e.key so WASD works when
// e.code is missing/odd (some browsers, IMEs, remote desktops).
const KEY_ALIASES = { w: 'KeyW', a: 'KeyA', s: 'KeyS', d: 'KeyD', q: 'KeyQ', ' ': 'Space' };
function codeOf(e) {
  if (e.code && e.code !== 'Unidentified') return e.code;
  return KEY_ALIASES[(e.key || '').toLowerCase()] || e.key;
}
function isTyping() {
  const a = document.activeElement;
  return a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.isContentEditable);
}
function releaseAll() { for (const k of keys) justReleased.add(k); keys.clear(); }

window.addEventListener('keydown', (e) => {
  if (isTyping()) return;
  const code = codeOf(e);
  // Cmd/Ctrl combos swallow the matching keyup on macOS → keys get stuck.
  if (e.metaKey || e.ctrlKey) { releaseAll(); return; }
  if (!keys.has(code)) justPressed.add(code);
  keys.add(code);
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(code)) {
    e.preventDefault();
  }
  // A focused menu button would otherwise eat Space/Enter and keep focus.
  const a = document.activeElement;
  if (a && a.tagName === 'BUTTON' && document.getElementById('app')?.classList.contains('playing')) a.blur();
}, true);
window.addEventListener('keyup', (e) => {
  const code = codeOf(e);
  keys.delete(code); justReleased.add(code);
  // Also clear the key's alias so a code/key mismatch can never leave it stuck.
  const alias = KEY_ALIASES[(e.key || '').toLowerCase()];
  if (alias) keys.delete(alias);
  if (e.key === 'Meta' || e.key === 'Control') releaseAll();
}, true);
window.addEventListener('blur', () => { releaseAll(); mouseButtons.clear(); downOnTarget.clear(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });

function onMove(e) {
  const el = target;
  const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
  mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
  mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  usingMouse = true;
}
function onDown(e) {
  // Only clicks that start on the game canvas count as game input, so clicking
  // a menu button (Speel, difficulty) never registers as a shot/serve.
  if (!mouseButtons.has(e.button)) mousePressed.add(e.button);
  mouseButtons.add(e.button);
  downOnTarget.add(e.button);
  usingMouse = true;
  e.preventDefault();
  // preventDefault blocks the default focus change, so take keyboard focus
  // explicitly — otherwise WASD stays with a menu button/input or the parent frame.
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  window.focus();
}
function onUp(e) {
  mouseButtons.delete(e.button);
  if (downOnTarget.has(e.button)) {
    mouseReleased.add(e.button);
    downOnTarget.delete(e.button);
  }
}

export const Input = {
  // Attach mouse handling to a specific element (the WebGL canvas). Release is
  // tracked on window so letting go off-canvas still ends a charge.
  bindMouse(el) {
    target = el;
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mousedown', onDown);
    el.addEventListener('contextmenu', (ev) => ev.preventDefault());
    window.addEventListener('mouseup', onUp);
  },
  isDown(code) { return keys.has(code); },
  wasPressed(code) {
    if (justPressed.has(code)) { justPressed.delete(code); return true; }
    return false;
  },
  wasReleased(code) {
    if (justReleased.has(code)) { justReleased.delete(code); return true; }
    return false;
  },
  mouseNDC() { return { x: mouse.x, y: mouse.y }; },
  usingMouse() { return usingMouse; },
  isMouseDown(b) { return mouseButtons.has(b); },
  mouseWasPressed(b) {
    if (mousePressed.has(b)) { mousePressed.delete(b); return true; }
    return false;
  },
  mouseWasReleased(b) {
    if (mouseReleased.has(b)) { mouseReleased.delete(b); return true; }
    return false;
  },
  clearFrame() { justPressed.clear(); justReleased.clear(); mousePressed.clear(); mouseReleased.clear(); },
  // Call when a match starts: drop menu focus so keys go straight to the game.
  focusGame() {
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
    window.focus();
    keys.clear();
  },
  moveVector() {
    let x = 0, z = 0;
    if (keys.has('ArrowLeft') || keys.has('KeyA')) x += 1;
    if (keys.has('ArrowRight') || keys.has('KeyD')) x -= 1;
    if (keys.has('ArrowUp') || keys.has('KeyW')) z += 1;
    if (keys.has('ArrowDown') || keys.has('KeyS')) z -= 1;
    return { x, z };
  },
};
