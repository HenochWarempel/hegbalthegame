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
let touchAimId = null;          // pointer id of the finger currently aiming on the court

// Phones and tablets (coarse pointer): no keyboard, so the aim starts at a point
// ahead of the player and the on-screen controls are active. Desktop (fine
// pointer) never takes this path and keeps the original mouse/keyboard code.
const TOUCH = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
if (TOUCH) { mouse.x = 0; mouse.y = 0.15; usingMouse = true; }

// On-screen joystick, screen space: +x right, +y down, each in -1..1.
const touchMove = { x: 0, y: 0 };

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
window.addEventListener('blur', () => { releaseAll(); mouseButtons.clear(); downOnTarget.clear(); touchAimId = null; });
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

// ---- Touch (coarse pointer only): a finger on the court only aims ----
function onTouchDown(e) {
  onMove(e);
  touchAimId = e.pointerId;
}
function onTouchMove(e) {
  if (e.pointerId === touchAimId) onMove(e);
}
function onTouchUp(e) {
  if (e.pointerId === touchAimId) touchAimId = null;
}

// ---- Touch controls: on-screen joystick, KRACHT and WISSEL buttons ----
function bindTouchControls() {
  const joy = document.getElementById('joy');
  const joyKnob = document.getElementById('joyKnob');
  const kickBtn = document.getElementById('kickBtn');
  const switchBtn = document.getElementById('switchBtn');
  const JOY_R = 54;
  let joyId = null, joyCx = 0, joyCy = 0;
  const joyMove = (e) => {
    let dx = e.clientX - joyCx, dy = e.clientY - joyCy;
    const m = Math.hypot(dx, dy);
    if (m > JOY_R) { dx *= JOY_R / m; dy *= JOY_R / m; }
    touchMove.x = dx / JOY_R;
    touchMove.y = dy / JOY_R;
    if (joyKnob) joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  };
  const joyEnd = (e) => {
    if (e.pointerId !== joyId) return;
    joyId = null; touchMove.x = 0; touchMove.y = 0;
    if (joyKnob) joyKnob.style.transform = '';
  };
  if (joy) {
    joy.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      joyId = e.pointerId;
      joy.setPointerCapture(joyId);
      const r = joy.getBoundingClientRect();
      joyCx = r.left + r.width / 2; joyCy = r.top + r.height / 2;
      joyMove(e);
    });
    joy.addEventListener('pointermove', (e) => { if (e.pointerId === joyId) joyMove(e); });
    joy.addEventListener('pointerup', joyEnd);
    joy.addEventListener('pointercancel', joyEnd);
  }
  if (kickBtn) {
    kickBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      kickBtn.setPointerCapture(e.pointerId);
      if (!keys.has('TouchKick')) justPressed.add('TouchKick');
      keys.add('TouchKick');
    });
    const kickUp = () => { if (keys.has('TouchKick')) { keys.delete('TouchKick'); justReleased.add('TouchKick'); } };
    kickBtn.addEventListener('pointerup', kickUp);
    kickBtn.addEventListener('pointercancel', kickUp);
  }
  if (switchBtn) {
    switchBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); justPressed.add('TouchSwitch'); });
  }
}

export const Input = {
  // Attach pointer handling to the WebGL canvas. Desktop uses the original mouse
  // events; touch devices use pointer events so a finger never counts as a kick.
  // Release is tracked on window so letting go off-canvas still ends a charge.
  bindMouse(el) {
    target = el;
    el.addEventListener('contextmenu', (ev) => ev.preventDefault());
    if (TOUCH) {
      el.addEventListener('pointerdown', onTouchDown);
      el.addEventListener('pointermove', onTouchMove);
      window.addEventListener('pointerup', onTouchUp);
      window.addEventListener('pointercancel', onTouchUp);
      bindTouchControls();
      return;
    }
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
  },
  isTouch() { return TOUCH; },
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
    if (TOUCH) {
      // Joystick: screen right is world -x, screen up is world +z (opponent side).
      x += -touchMove.x;
      z += -touchMove.y;
      const m = Math.hypot(x, z);
      if (m > 1) { x /= m; z /= m; }
    }
    return { x, z };
  },
};
