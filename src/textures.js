import * as THREE from 'three';

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

// Herringbone brick paver pattern, like the parking lot in the reference photo.
export function makePaverTexture() {
  const size = 256;
  const c = canvas(size, size);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#8f8a82';
  ctx.fillRect(0, 0, size, size);

  const brickW = 34, brickH = 14, gap = 2;
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.rotate(Math.PI / 4);
  ctx.translate(-size, -size);
  for (let y = -brickH; y < size * 2; y += brickH + gap) {
    let offset = (Math.floor(y / (brickH + gap)) % 2 === 0) ? 0 : (brickW + gap) / 2;
    for (let x = -brickW + offset; x < size * 2; x += brickW + gap) {
      const shade = 0.82 + Math.random() * 0.22;
      const grey = Math.random() > 0.5;
      const base = grey ? [128, 124, 116] : [150, 108, 88];
      ctx.fillStyle = `rgb(${base[0] * shade | 0},${base[1] * shade | 0},${base[2] * shade | 0})`;
      ctx.fillRect(x, y, brickW, brickH);
    }
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeGrassTexture() {
  const size = 128;
  const c = canvas(size, size);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#5f8d3a';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * size, y = Math.random() * size;
    const l = 2 + Math.random() * 4;
    const shade = 0.7 + Math.random() * 0.5;
    ctx.strokeStyle = `rgba(${70 * shade | 0},${128 * shade | 0},${42 * shade | 0},0.8)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 3, y - l);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeHedgeTexture() {
  const size = 128;
  const c = canvas(size, size);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2c5e26';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * size, y = Math.random() * size;
    const r = 1 + Math.random() * 2.4;
    // lighter leaves toward the sunlit top of the hedge
    const shade = 0.55 + Math.random() * 0.6 + (1 - y / size) * 0.35;
    ctx.fillStyle = `rgba(${44 * shade | 0},${108 * shade | 0},${36 * shade | 0},0.9)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Bright arcade summer sky: deep blue zenith fading to a hazy horizon, with
// soft puffy clouds that wrap seamlessly around the dome.
export function makeSkyTexture() {
  const w = 1024, h = 512;
  const c = canvas(w, h);
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#1f63d6');
  grad.addColorStop(0.45, '#4f97ea');
  grad.addColorStop(0.78, '#a9d4f5');
  grad.addColorStop(0.86, '#dff0fb');
  grad.addColorStop(1, '#eef6f8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  const puff = (x, y, r, a) => {
    for (const ox of [-w, 0, w]) {
      const g = ctx.createRadialGradient(x + ox, y, 0, x + ox, y, r);
      g.addColorStop(0, `rgba(255,255,255,${a})`);
      g.addColorStop(0.55, `rgba(255,255,255,${a * 0.55})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x + ox, y, r, r * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  for (let i = 0; i < 14; i++) {
    const cx = Math.random() * w, cy = h * (0.5 + Math.random() * 0.28);
    const base = 40 + Math.random() * 60;
    for (let j = 0; j < 7; j++) {
      puff(cx + (Math.random() - 0.5) * base * 2.4, cy + (Math.random() - 0.5) * base * 0.35, base * (0.5 + Math.random() * 0.6), 0.55 + Math.random() * 0.3);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Mowing-stripe overlay for the grass half of the court.
export function makeMowStripeTexture(bands = 8) {
  const c = canvas(4, 256);
  const ctx = c.getContext('2d');
  const bh = 256 / bands;
  for (let i = 0; i < bands; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0)' : 'rgba(225,255,170,0.16)';
    ctx.fillRect(0, i * bh, 4, bh);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  return tex;
}

export function makeBrickWallTexture(colorA = '#a6482f', colorB = '#8f3c26') {
  const size = 64;
  const c = canvas(size, size);
  const ctx = c.getContext('2d');
  ctx.fillStyle = colorA;
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = colorB;
  const bw = 16, bh = 8;
  for (let y = 0; y < size; y += bh) {
    const offset = (y / bh) % 2 === 0 ? 0 : bw / 2;
    for (let x = -bw; x < size; x += bw) {
      ctx.fillRect(x + offset + 1, y + 1, bw - 2, bh - 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Compacted sand/gravel with scattered grit and a few worn grass patches near the edges.
export function makeGravelTexture(wMeters, dMeters) {
  const size = 1024;
  const c = canvas(size, size);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#cdbf9f';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 260; i++) {
    const x = Math.random() * size, y = Math.random() * size, r = 20 + Math.random() * 70;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const light = Math.random() > 0.5;
    g.addColorStop(0, light ? 'rgba(228,218,196,0.35)' : 'rgba(168,152,120,0.3)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 26000; i++) {
    const v = 120 + Math.random() * 110 | 0;
    ctx.fillStyle = `rgba(${v},${v - 12},${v - 34},${0.35 + Math.random() * 0.5})`;
    const s = Math.random() < 0.85 ? 1.2 : 2.4;
    ctx.fillRect(Math.random() * size, Math.random() * size, s, s);
  }
  // Grass creeping in from the edges.
  for (let i = 0; i < 900; i++) {
    const edge = Math.random();
    let x, y;
    if (edge < 0.4) { x = Math.random() * size; y = size - Math.random() * 60; }
    else if (edge < 0.7) { x = Math.random() * 50; y = Math.random() * size; }
    else { x = Math.random() * size; y = Math.random() * 1000; if (Math.random() > 0.08) continue; }
    ctx.strokeStyle = `rgba(${80 + Math.random() * 40 | 0},${120 + Math.random() * 40 | 0},55,0.8)`;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (Math.random() - 0.5) * 6, y - 4 - Math.random() * 8); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
