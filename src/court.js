import * as THREE from 'three';
import { makePaverTexture, makeGrassTexture, makeHedgeTexture, makeSkyTexture, makeBrickWallTexture, makeGravelTexture } from './textures.js';

// World layout (meters). Hedge sits on the z=0 plane, Team A plays on -z (paved
// side, matches camera / reference photo), Team B plays on +z (grass side).
export const COURT = {
  width: 12,          // playable width, x in [-6, 6]
  halfWidth: 6,
  depth: 9,           // each team's playable depth (far red line / baseline)
  lineNear: 0.36,     // near red line, along the hedge
  lineTol: 0.12,      // ~ball radius: a ball touching a line still counts in
  serveLineZ: 6.2,    // server must stand at |z| >= this
  hedge: {
    height: 1.3,
    halfThickness: 0.32,
    halfLength: 6.6,
  },
};

function roofGeometry(width, depth, height) {
  // Simple gabled ("tent") roof: a triangular-cross-section prism.
  const w = width / 2, d = depth / 2;
  const positions = new Float32Array([
    // ridge line along z at x=0, y=height; eaves at y=0, x=+-w
    -w, 0, -d,   w, 0, -d,   0, height, -d,
    -w, 0,  d,   w, 0,  d,   0, height,  d,
    // front triangle
    -w, 0, -d,  0, height, -d,  -w, 0, d,
    0, height, -d, 0, height, d, -w, 0, d,
    // back triangle
    w, 0, -d, w, 0, d, 0, height, -d,
    w, 0, d, 0, height, d, 0, height, -d,
    // end caps
    -w, 0, -d, w, 0, -d, 0, height, -d,
    -w, 0, d, 0, height, d, w, 0, d,
  ]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

function makeHouse(x, z, hue) {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshLambertMaterial({ color: hue });
  const w = 3.6 + Math.random() * 1.4, h = 3 + Math.random() * 1.2, d = 3.2 + Math.random() * 1.2;
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
  body.position.y = h / 2;
  group.add(body);

  const roofMat = new THREE.MeshLambertMaterial({ color: 0x2b2b30 });
  const roof = new THREE.Mesh(roofGeometry(w + 0.3, d + 0.3, 1.4 + Math.random() * 0.5), roofMat);
  roof.position.y = h;
  group.add(roof);

  // A couple of window accents.
  const winMat = new THREE.MeshBasicMaterial({ color: 0x1c2430 });
  for (let i = -1; i <= 1; i += 2) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.7), winMat);
    win.position.set(i * w * 0.22, h * 0.5, d / 2 + 0.01);
    group.add(win);
  }

  group.position.set(x, 0, z);
  group.rotation.y = (Math.random() - 0.5) * 0.3;
  group.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return group;
}

function makeTree(scale = 1) {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12 * scale, 0.16 * scale, 1.6 * scale, 6),
    new THREE.MeshLambertMaterial({ color: 0x4a3826 })
  );
  trunk.position.y = 0.8 * scale;
  group.add(trunk);
  const foliageMat = new THREE.MeshLambertMaterial({ color: 0x3f7a35 });
  for (let i = 0; i < 3; i++) {
    const s = (1.1 - i * 0.22) * scale;
    const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), foliageMat);
    blob.position.set((Math.random() - 0.5) * 0.4 * scale, (1.7 + i * 0.65) * scale, (Math.random() - 0.5) * 0.4 * scale);
    blob.rotation.set(Math.random(), Math.random(), Math.random());
    group.add(blob);
  }
  group.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return group;
}

function makeBushCluster(count = 5, spread = 1.6, scale = 1) {
  const group = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: 0x3a6b30 });
  for (let i = 0; i < count; i++) {
    const s = (0.35 + Math.random() * 0.35) * scale;
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), mat);
    b.position.set((Math.random() - 0.5) * spread, s * 0.7, (Math.random() - 0.5) * spread * 0.6);
    b.rotation.set(Math.random(), Math.random(), Math.random());
    group.add(b);
  }
  group.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return group;
}

function makeStreetlight() {
  const group = new THREE.Group();
  const poleMat = new THREE.MeshLambertMaterial({ color: 0x555a5c });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 5.2, 8), poleMat);
  pole.position.y = 2.6;
  group.add(pole);

  const armCurveGroup = new THREE.Group();
  armCurveGroup.position.y = 5.1;
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.3, 6), poleMat);
  arm.rotation.z = Math.PI / 2.3;
  arm.position.set(0.55, 0.25, 0);
  armCurveGroup.add(arm);
  group.add(armCurveGroup);

  const lampMat = new THREE.MeshLambertMaterial({ color: 0x2c2f31 });
  const lamp = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.35, 4, 8), lampMat);
  lamp.rotation.z = Math.PI / 2;
  lamp.position.set(1.05, 5.5, 0);
  group.add(lamp);

  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfff2c0 })
  );
  glow.position.set(1.05, 5.38, 0);
  group.add(glow);

  group.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return group;
}

function makeCar(color = 0x4b4f54) {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshLambertMaterial({ color });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.55, 4.2), bodyMat);
  body.position.y = 0.55;
  group.add(body);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 2.2), bodyMat);
  cabin.position.set(0, 1.05, -0.2);
  group.add(cabin);
  const glassMat = new THREE.MeshLambertMaterial({ color: 0x1b2530 });
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.4, 2.0), glassMat);
  glass.position.set(0, 1.05, -0.2);
  group.add(glass);
  const wheelMat = new THREE.MeshLambertMaterial({ color: 0x111111 });
  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.25, 10);
  const positions = [[-0.95, 0.32, 1.35], [0.95, 0.32, 1.35], [-0.95, 0.32, -1.35], [0.95, 0.32, -1.35]];
  for (const [x, y, z] of positions) {
    const wheel = new THREE.Mesh(wheelGeo, wheelMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, y, z);
    group.add(wheel);
  }
  const tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.05), new THREE.MeshBasicMaterial({ color: 0xaa1111 }));
  tailLight.position.set(0.7, 0.6, 2.1);
  group.add(tailLight);
  const tailLight2 = tailLight.clone();
  tailLight2.position.x = -0.7;
  group.add(tailLight2);
  group.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return group;
}

export function buildCourt(scene) {
  const paverTex = makePaverTexture();
  paverTex.repeat.set(6, 5);
  const grassTex = makeGrassTexture();
  grassTex.repeat.set(40, 40);
  const hedgeTex = makeHedgeTexture();
  hedgeTex.repeat.set(4, 1);

  scene.fog = new THREE.Fog(0xcfe6f6, 38, 110);
  scene.background = new THREE.Color(0x8fc4ef);

  // Sky dome: bright arcade summer sky with puffy clouds.
  const skyTex = makeSkyTexture();
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(90, 48, 24, 0, Math.PI * 2, 0, Math.PI / 1.7),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, toneMapped: false })
  );
  scene.add(sky);

  // Base grass field (far/grass side + surrounding wasteland).
  const grass = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 160),
    new THREE.MeshLambertMaterial({ map: grassTex })
  );
  grass.rotation.x = -Math.PI / 2;
  grass.position.y = -0.01;
  grass.receiveShadow = true;
  scene.add(grass);

  // Paved parking lot: runs on past the court to the right (-x on screen),
  // where the cars are parked. Left (+x) ends at the fence/verge.
  const pvL = COURT.halfWidth + 1.8, pvR = -27, pvBack = -14.5;
  const paverW = pvL - pvR, paverD = -pvBack + 0.4;
  paverTex.repeat.set(6 * paverW / 16, 5 * paverD / 12);
  const pavers = new THREE.Mesh(
    new THREE.PlaneGeometry(paverW, paverD),
    new THREE.MeshLambertMaterial({ map: paverTex })
  );
  pavers.rotation.x = -Math.PI / 2;
  pavers.position.set((pvL + pvR) / 2, 0.005, (0.4 + pvBack) / 2);
  pavers.receiveShadow = true;
  scene.add(pavers);

  // Painted court lines: bright red and clearly visible on grass and pavement.
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xf0232f, toneMapped: false });
  const LINE_W = 0.18;
  function makeLine(len, x, z, rotY = 0) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(len, LINE_W), lineMat);
    line.rotation.x = -Math.PI / 2;
    line.rotation.z = rotY;
    line.position.set(x, 0.02, z);
    scene.add(line);
  }
  // A clean, closed, identical rectangle on each side of the hedge. Both boxes
  // are exactly COURT.width wide and (COURT.depth - zNear) deep, capped by a
  // baseline, so no lines run on past the field.
  const zNear = COURT.lineNear;
  const zFar = COURT.depth;
  const sideLen = zFar - zNear;
  const sideMid = (zFar + zNear) / 2;
  function courtBox(sign) {
    makeLine(COURT.width, 0, sign * zNear);                       // along the hedge
    makeLine(COURT.width, 0, sign * zFar);                        // baseline
    makeLine(sideLen, -COURT.halfWidth, sign * sideMid, Math.PI / 2);
    makeLine(sideLen, COURT.halfWidth, sign * sideMid, Math.PI / 2);
  }
  courtBox(-1); // Team A (near)
  courtBox(1);  // Team B (far)

  // Hedge "net" across the middle, then a gap (gravel path) and the hedge
  // carrying on beside the parking lot, like the real spot.
  const hedgeMat = new THREE.MeshLambertMaterial({ map: hedgeTex });
  function buildHedge(x0, x1) {
    const g = new THREE.Group();
    const len = x1 - x0;
    const tex = hedgeTex.clone();
    tex.needsUpdate = true;
    tex.repeat.set(4 * len / (COURT.hedge.halfLength * 2), 1);
    const mat = len === COURT.hedge.halfLength * 2 ? hedgeMat : new THREE.MeshLambertMaterial({ map: tex });
    const main = new THREE.Mesh(new THREE.BoxGeometry(len, COURT.hedge.height, COURT.hedge.halfThickness * 2), mat);
    main.position.set((x0 + x1) / 2, COURT.hedge.height / 2, 0);
    g.add(main);
    const blobs = Math.round(len * 3.5);
    for (let i = 0; i < blobs; i++) {
      const s = 0.22 + Math.random() * 0.16;
      const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), mat);
      blob.position.set(x0 + 0.15 + Math.random() * (len - 0.3), COURT.hedge.height - 0.05 + Math.random() * 0.16, (Math.random() - 0.5) * COURT.hedge.halfThickness * 1.6);
      g.add(blob);
    }
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    scene.add(g);
    return g;
  }
  const hedgeGroup = buildHedge(-COURT.hedge.halfLength, COURT.hedge.halfLength);
  const gapX0 = -COURT.hedge.halfLength, gapX1 = gapX0 - 3.2;
  buildHedge(-26, gapX1);

  // Sand/gravel field behind the hedge, same footprint as the parking lot.
  const gravelMat = new THREE.MeshLambertMaterial({ map: makeGravelTexture(paverW, paverD) });
  const gravel = new THREE.Mesh(new THREE.PlaneGeometry(paverW, paverD), gravelMat);
  gravel.rotation.x = -Math.PI / 2;
  gravel.position.set((pvL + pvR) / 2, 0.004, -(0.4 + pvBack) / 2);
  gravel.receiveShadow = true;
  scene.add(gravel);
  const fieldBack = -pvBack;

  // Concrete wheel stops along the hedge on the parking side.
  const curbMat = new THREE.MeshLambertMaterial({ color: 0x8d8b86 });
  for (let x = 5.2; x > -25; x -= 2.6) {
    if (x < gapX0 + 0.6 && x > gapX1 - 0.6) continue;
    const curb = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.11, 0.22), curbMat);
    curb.position.set(x, 0.055, -0.72);
    curb.castShadow = curb.receiveShadow = true;
    scene.add(curb);
  }

  // Left of the court (+x on screen-left): fence with wire, tall grass verge,
  // shrubs and small trees, and the lamppost right next to the field.
  const fenceX = COURT.halfWidth + 1.9;
  const postMat = new THREE.MeshLambertMaterial({ color: 0x7a6748 });
  const wireMat = new THREE.MeshBasicMaterial({ color: 0x8a8a84 });
  const fenceZ0 = -13, fenceZ1 = 1.4;
  for (let z = fenceZ0; z <= fenceZ1 + 0.01; z += 2.4) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.25, 7), postMat);
    post.position.set(fenceX + (Math.random() - 0.5) * 0.08, 0.62, z);
    post.castShadow = true;
    scene.add(post);
  }
  for (const y of [0.45, 0.8, 1.1]) {
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, fenceZ1 - fenceZ0, 3), wireMat);
    wire.rotation.x = Math.PI / 2;
    wire.position.set(fenceX, y, (fenceZ0 + fenceZ1) / 2);
    scene.add(wire);
  }
  // A leaning brace like in the photo.
  const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6), postMat);
  brace.position.set(fenceX + 0.1, 0.5, -1.6);
  brace.rotation.x = 1.15;
  scene.add(brace);
  // Fence continues behind the hedge across the field.
  for (let x = fenceX; x > -24; x -= 3) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.1, 6), postMat);
    post.position.set(x, 0.55, fieldBack + 0.6);
    scene.add(post);
  }

  // Tall wild grass tufts (verge on the left, field behind the court).
  const tuftGeo = new THREE.ConeGeometry(0.16, 1, 5);
  tuftGeo.translate(0, 0.5, 0);
  const tuftMat = new THREE.MeshLambertMaterial({ color: 0x7ea54a });
  const tuftSpots = [];
  for (let i = 0; i < 520; i++) tuftSpots.push([fenceX - 0.3 + Math.random() * 9, -14 + Math.random() * 32]);
  for (let i = 0; i < 520; i++) tuftSpots.push([-27 + Math.random() * 34, fieldBack + 1 + Math.random() * 7]);
  const tufts = new THREE.InstancedMesh(tuftGeo, tuftMat, tuftSpots.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3(), e = new THREE.Euler();
  const tint = new THREE.Color();
  tuftSpots.forEach(([x, z], i) => {
    const h = 0.45 + Math.random() * 0.6;
    e.set((Math.random() - 0.5) * 0.35, Math.random() * 6.3, (Math.random() - 0.5) * 0.35);
    q.setFromEuler(e);
    sc.set(1 + Math.random(), h, 1 + Math.random());
    pos.set(x, 0, z);
    m4.compose(pos, q, sc);
    tufts.setMatrixAt(i, m4);
    tint.setHSL(0.22 + Math.random() * 0.06, 0.45, 0.32 + Math.random() * 0.14);
    tufts.setColorAt(i, tint);
  });
  tufts.castShadow = true;
  scene.add(tufts);

  // Shrubs and small (young) trees on the left verge.
  for (let i = 0; i < 9; i++) {
    const bush = makeBushCluster(7, 2.2, 1.3 + Math.random() * 0.9);
    bush.position.set(fenceX + 1.6 + Math.random() * 5, 0, -13 + i * 3.2 + Math.random());
    scene.add(bush);
  }
  for (let i = 0; i < 7; i++) {
    const tree = makeTree(0.9 + Math.random() * 0.7);
    tree.position.set(fenceX + 2 + Math.random() * 6, 0, -12 + i * 4.2 + Math.random() * 1.5);
    scene.add(tree);
  }
  // Big trees behind the hedge (centre-back) and a tree line on the far right.
  for (let i = 0; i < 9; i++) {
    const tree = makeTree(1.5 + Math.random() * 1.1);
    tree.position.set(-6 + i * 2.6 + (Math.random() - 0.5), 0, fieldBack + 2.5 + Math.random() * 3);
    scene.add(tree);
  }
  for (let i = 0; i < 7; i++) {
    const tree = makeTree(1.6 + Math.random() * 0.9);
    tree.position.set(-14 - i * 2.4 + (Math.random() - 0.5), 0, fieldBack + 2 + Math.random() * 4);
    scene.add(tree);
  }
  for (let i = 0; i < 6; i++) {
    const bush = makeBushCluster(6, 2, 1.2 + Math.random() * 0.6);
    bush.position.set(-6 + i * 3.2, 0, fieldBack + 1.6 + Math.random());
    scene.add(bush);
  }

  // Background houses beyond the far field (white, red brick, grey).
  const houseHues = [0xeeeae2, 0xa5462f, 0x8f8878, 0xe4ded2, 0x7a3a2c];
  const housePositions = [[16, 26], [10, 28], [4, 27], [-3, 29], [-20, 26], [-26, 28]];
  housePositions.forEach(([x, z], i) => scene.add(makeHouse(x, z, houseHues[i % houseHues.length])));

  // Lamppost directly to the left of the court, arm reaching over the field.
  const light = makeStreetlight();
  light.position.set(fenceX + 0.5, 0, 0.7);
  light.rotation.y = Math.PI;
  scene.add(light);

  // Cars parked on the lot, just right of the court past the gap.
  const carColors = [0x4b4f54, 0xd8d8d6, 0x1d2a44, 0x7b1f1f, 0x2a2a2c];
  [gapX1 - 2.1, gapX1 - 4.9, gapX1 - 7.7, gapX1 - 10.5, gapX1 - 13.3].forEach((x, i) => {
    if (i === 3) return; // an empty bay
    const car = makeCar(carColors[i]);
    car.position.set(x + (Math.random() - 0.5) * 0.3, 0, -3.0 + (Math.random() - 0.5) * 0.3);
    car.rotation.y = Math.PI + (Math.random() - 0.5) * 0.06;
    scene.add(car);
  });

  // Stray ball by the curb, a nod to the reference photo.
  const strayBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 10),
    new THREE.MeshLambertMaterial({ color: 0x2a6f6b })
  );
  strayBall.position.set(gapX1 - 1.2, 0.18, -0.5);
  scene.add(strayBall);

  return { hedgeGroup };
}

function makeSpectator(shirtColor) {
  const group = new THREE.Group();
  const skin = 0xe0b394;
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.55, 4, 8), new THREE.MeshLambertMaterial({ color: shirtColor }));
  body.position.y = 0.9;
  group.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshLambertMaterial({ color: skin }));
  head.position.y = 1.35;
  group.add(head);
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.7, 8), new THREE.MeshLambertMaterial({ color: 0x2c2f38 }));
  legs.position.y = 0.35;
  group.add(legs);
  group.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return group;
}
