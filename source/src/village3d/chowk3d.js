/**
 * Om Chowk, Chelhar, rebuilt in 3D from the two pictures of it, and a camera that the page's
 * scroll flies around it: from close above the canopy, down through the arches, out to the
 * front, once round the chowk, and back to the front for the closing view. Phones held upright
 * (`phone`) fly the same way, framed for a tall, narrow screen (KEYS_PHONE).
 *
 * This file is built on its own (vite build --mode chowk3d → art/village/chowk3d.js) and loaded
 * only as a guest nears the village page, so three.js never weighs on the rest of the card.
 *
 *   const chowk = createChowk(canvas, { lite, phone, onReady, onLost })
 *   chowk.setTarget(p)      scroll progress through the page, 0…1; the camera eases towards it
 *   chowk.setVisible(bool)  draw only while the page is on screen
 *   chowk.resize()          after the canvas changes size
 *   chowk.footline()        how far down the canvas the chowk's foot comes in the closing view, 0…1
 *                           (phones put its caption just under it)
 *   chowk.warm()            draw the first frame once the shaders are compiled, even off screen (onReady follows)
 *   chowk.dispose()
 *
 * Nothing in the scene moves but the camera, and a frame is drawn only when the camera has moved.
 */
import {
  ACESFilmicToneMapping,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  InstancedMesh,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  RepeatWrapping,
  RingGeometry,
  Scene,
  ShadowMaterial,
  ShapePath,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { OM_BOUNDS, OM_PATH } from './omPath.js';

/* ── Measurements (1 unit ≈ 1 m), read off the two pictures ─────────────────────────────── */
const R = 5; // round base
const BASE_H = 1; // its tiled wall
const FLOOR = BASE_H; // the floor inside the railing
const RAIL_R = 4.7;
const RAIL_H = 1.5;
const PLINTH_R = 2.25; // raised round step under the Oms
const PLINTH_H = 0.28;
const CANOPY_R = 2.6;
const CANOPY_BOTTOM = FLOOR + 6.3;
const CANOPY_H = 0.75;
const CANOPY_TOP = CANOPY_BOTTOM + CANOPY_H;
const LEG_R = 5.7; // where the four arches meet the ground
const FOOT = { w: 1.25, h: 0.45, d: 0.95 }; // the block each arch stands on
const OM_W = 3.1;
const OM_H = 3.9;
const OM_DEPTH = 0.5;
const OM_OUT = 1.62; // each Om stands this far out from the pole, facing out

const COLORS = {
  red: '#cf1d16',
  white: '#f4f1ec',
  tile: '#ebc79b',
  floor: '#f1dbbd',
  navy: '#1d2945',
  blue: '#2156a6',
  chrome: '#cfd3d9',
  gold: '#e2a92b',
  marble: '#f3ebe0',
  lamp: '#26262b',
};

/* ── The camera's flight, as keyframes against scroll progress ───────────────────────────
 * az: angle round the chowk (degrees; 45 is the front picture's view, between two arches)
 * dist: distance out from the centre, y: height, ty: height looked at
 * fit: how far the view widens on narrow screens to keep the whole chowk in frame (0 none, 1 all)
 */
const KEYS = [
  // 1 · Close above the canopy, looking down on its gravel top
  { p: 0.0, az: -10, dist: 0.7, y: 15.2, ty: CANOPY_TOP, fit: 0 },
  // …rising a little and turning, so the whole round top and the arches below it come into view
  { p: 0.14, az: 12, dist: 3.6, y: 17.4, ty: 6.6, fit: 0.35 },
  // 2 · Down past the canopy's edge, between two arches
  { p: 0.27, az: 32, dist: 6.2, y: 10.8, ty: 4.6, fit: 0.5 },
  // …in among the arches, face to face with the Oms
  { p: 0.39, az: 45, dist: 8.6, y: 5.0, ty: 3.7, fit: 0.6 },
  // 3 · Out to the front: the whole chowk, as in the front picture
  { p: 0.51, az: 45, dist: 19, y: 5.2, ty: 4.0, fit: 1 },
  // 4 · Once round it, rising and dipping a little to see it from different heights
  { p: 0.61, az: 135, dist: 18.5, y: 8.2, ty: 3.9, fit: 1 },
  { p: 0.71, az: 225, dist: 17.5, y: 4.2, ty: 3.9, fit: 1 },
  { p: 0.81, az: 315, dist: 18.5, y: 8.4, ty: 3.9, fit: 1 },
  // 5 · Back to the front, settling a little further back, the whole chowk in the middle of the screen
  { p: 0.89, az: 405, dist: 20, y: 5.4, ty: 4.2, fit: 1 },
  { p: 1.0, az: 405, dist: 23, y: 5.6, ty: 4.2, fit: 1 },
];
/* Phones held upright (createChowk's `phone`, on a screen taller than wide): the same flight,
   framed for a tall, narrow screen. The views from above stand back far enough to show the whole
   round top; the front views come closer, so the chowk fills the width; and the closing view
   leaves room under it for its caption. */
const KEYS_PHONE = [
  // 1 · Above the canopy, the whole round top across the screen
  { p: 0.0, az: -10, dist: 0.7, y: 15.2, ty: CANOPY_TOP, fit: 1 },
  // …rising a little and turning, the arches below coming into view
  { p: 0.14, az: 12, dist: 3.6, y: 17.4, ty: 6.6, fit: 1 },
  // 2 · Down past the canopy's edge, between two arches
  { p: 0.27, az: 32, dist: 6.2, y: 10.8, ty: 4.6, fit: 0.5 },
  // …face to face with the Oms
  { p: 0.39, az: 45, dist: 8.6, y: 5.0, ty: 3.7, fit: 0.4 },
  // 3 · Out to the front: the whole chowk across the screen, a little room either side
  { p: 0.51, az: 45, dist: 16.5, y: 5.2, ty: 4.0, fit: 1 },
  // 4 · Once round it, standing back enough that the arches stay in frame side-on
  { p: 0.61, az: 135, dist: 19.5, y: 8.2, ty: 3.9, fit: 1 },
  { p: 0.71, az: 225, dist: 18.5, y: 4.2, ty: 3.9, fit: 1 },
  { p: 0.81, az: 315, dist: 19.5, y: 8.4, ty: 3.9, fit: 1 },
  // 5 · Back to the front, the whole chowk across the screen and a little above the middle, its
  //     caption under it
  { p: 0.89, az: 405, dist: 17, y: 5.2, ty: 3.6, fit: 1 },
  { p: 1.0, az: 405, dist: 16.5, y: 5.2, ty: 3.4, fit: 1 },
];
const CHANNELS = ['az', 'dist', 'y', 'ty', 'fit'];

/** Monotone cubic (Fritsch–Carlson) through the keyframes: smooth, and never overshoots. */
function makeTrack(keys, name) {
  const xs = keys.map((k) => k.p);
  const ys = keys.map((k) => k[name]);
  const n = xs.length;
  const d = [];
  const m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i += 1) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i += 1) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i += 1) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
    } else {
      const a = m[i] / d[i];
      const b = m[i + 1] / d[i];
      const s = a * a + b * b;
      if (s > 9) {
        const t = 3 / Math.sqrt(s);
        m[i] = t * a * d[i];
        m[i + 1] = t * b * d[i];
      }
    }
  }
  return (x) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i += 1;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

/* ── Painted surfaces ─────────────────────────────────────────────────────────────────── */
function canvasTexture(w, h, paint) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d'), w, h);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Seeded random, so the tiles and gravel come out the same on every visit */
function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function shade(hex, amount) {
  const c = new Color(hex);
  c.offsetHSL(0, 0, amount);
  return `#${c.getHexString()}`;
}

/** The base's wall: beige tiles with fine joints, wrapped round it */
function wallTiles() {
  const rand = rng(7);
  const t = canvasTexture(512, 128, (g, w, h) => {
    const cols = 16;
    const rows = 4;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        g.fillStyle = shade(COLORS.tile, (rand() - 0.5) * 0.05);
        g.fillRect((c * w) / cols, (r * h) / rows, w / cols, h / rows);
      }
    }
    g.strokeStyle = 'rgba(160,110,60,0.45)';
    g.lineWidth = 2;
    for (let c = 0; c <= cols; c += 1) {
      g.beginPath();
      g.moveTo((c * w) / cols, 0);
      g.lineTo((c * w) / cols, h);
      g.stroke();
    }
    for (let r = 0; r <= rows; r += 1) {
      g.beginPath();
      g.moveTo(0, (r * h) / rows);
      g.lineTo(w, (r * h) / rows);
      g.stroke();
    }
  });
  t.wrapS = RepeatWrapping;
  t.repeat.set(7, 1);
  return t;
}

/** The floor inside the railing: cream tiles with the blue ring */
function floorTiles(size) {
  const rand = rng(11);
  return canvasTexture(size, size, (g, w) => {
    const n = 34;
    const cell = w / n;
    for (let y = 0; y < n; y += 1) {
      for (let x = 0; x < n; x += 1) {
        g.fillStyle = shade(COLORS.floor, (rand() - 0.5) * 0.04);
        g.fillRect(x * cell, y * cell, cell, cell);
      }
    }
    g.strokeStyle = 'rgba(170,125,75,0.35)';
    g.lineWidth = Math.max(1, w / 700);
    for (let i = 0; i <= n; i += 1) {
      g.beginPath();
      g.moveTo(i * cell, 0);
      g.lineTo(i * cell, w);
      g.moveTo(0, i * cell);
      g.lineTo(w, i * cell);
      g.stroke();
    }
    const c = w / 2;
    const ring = (r0, r1, color) => {
      g.beginPath();
      g.arc(c, c, (r1 / R) * c, 0, Math.PI * 2);
      g.arc(c, c, (r0 / R) * c, 0, Math.PI * 2, true);
      g.fillStyle = color;
      g.fill();
    };
    ring(3.12, 3.62, shade(COLORS.blue, -0.06));
    ring(3.17, 3.57, COLORS.blue);
  });
}

/** The canopy's top: a ring of brown gravel round a heart of white pebbles, inside a cream rim */
function gravelTop(size, count) {
  const rand = rng(23);
  return canvasTexture(size, size, (g, w) => {
    const c = w / 2;
    g.fillStyle = '#6a341d';
    g.fillRect(0, 0, w, w);
    g.beginPath();
    g.arc(c, c, c * 0.46, 0, Math.PI * 2);
    g.fillStyle = '#ddd5c8';
    g.fill();
    const browns = ['#8c4a2b', '#a65e3b', '#72361e', '#b97650', '#9a5233'];
    const whites = ['#f6f2ea', '#e9e2d6', '#fffcf6', '#ddd4c6'];
    const scale = w / 1024;
    for (let i = 0; i < count; i += 1) {
      const white = i < count * 0.32;
      const rr = white ? Math.sqrt(rand()) * 0.47 : 0.45 + rand() * 0.55;
      const a = rand() * Math.PI * 2;
      const x = c + Math.cos(a) * rr * c;
      const y = c + Math.sin(a) * rr * c;
      const s = (white ? 6 + rand() * 5 : 7 + rand() * 6) * scale;
      // Each pebble turned by its own angle, with its glint where the turned pebble has it: the same
      // picture as turning the canvas for each, without saving and restoring it thousands of times
      const turn = rand() * Math.PI;
      const cos = Math.cos(turn);
      const sin = Math.sin(turn);
      g.beginPath();
      g.ellipse(x, y, s, s * (0.6 + rand() * 0.3), turn, 0, Math.PI * 2);
      g.fillStyle = (white ? whites : browns)[Math.floor(rand() * 4)];
      g.fill();
      g.beginPath();
      g.ellipse(x - s * 0.3 * cos + s * 0.25 * sin, y - s * 0.3 * sin - s * 0.25 * cos, s * 0.35, s * 0.2, turn, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255,255,255,0.35)';
      g.fill();
    }
  });
}

/** The canopy's edge: white, with its two red bands */
function canopyBands() {
  const t = canvasTexture(8, 256, (g, w, h) => {
    g.fillStyle = COLORS.white;
    g.fillRect(0, 0, w, h);
    g.fillStyle = COLORS.red;
    g.fillRect(0, h * 0.3, w, h * 0.09);
    g.fillRect(0, h * 0.5, w, h * 0.09);
  });
  t.wrapS = RepeatWrapping;
  return t;
}

/** A soft round shadow on the ground, under everything */
function groundShade() {
  return canvasTexture(256, 256, (g, w) => {
    const grad = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    grad.addColorStop(0, 'rgba(90,45,15,0.5)');
    grad.addColorStop(0.45, 'rgba(90,45,15,0.32)');
    grad.addColorStop(1, 'rgba(90,45,15,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, w);
  });
}

/* ── Shapes ───────────────────────────────────────────────────────────────────────────── */

/** The Om, cut from the font's outline, standing upright and centred, front face towards +z */
function omGeometry(lite) {
  const path = new ShapePath();
  const nums = (s) => s.trim().split(/\s+/).map(Number);
  for (const [, cmd, args] of OM_PATH.matchAll(/([MLQZ])([^MLQZ]*)/g)) {
    const a = nums(args);
    if (cmd === 'M') path.moveTo(a[0], a[1]);
    else if (cmd === 'L') path.lineTo(a[0], a[1]);
    else if (cmd === 'Q') path.quadraticCurveTo(a[0], a[1], a[2], a[3]);
  }
  const shapes = path.toShapes();
  const geo = new ExtrudeGeometry(shapes, {
    depth: OM_DEPTH * 1000,
    curveSegments: lite ? 6 : 10,
    bevelEnabled: true,
    bevelThickness: 30,
    bevelSize: 22,
    bevelSegments: lite ? 1 : 3,
  });
  const sx = OM_W / (OM_BOUNDS.maxX - OM_BOUNDS.minX);
  const sy = OM_H / (OM_BOUNDS.maxY - OM_BOUNDS.minY);
  geo.translate(-(OM_BOUNDS.minX + OM_BOUNDS.maxX) / 2, -OM_BOUNDS.minY, -OM_DEPTH * 500);
  geo.scale(sx, sy, 0.001);
  geo.computeVertexNormals();
  return geo;
}

/**
 * One arch: a white band of rectangular section that rises from the ground outside the base
 * and curves in to meet the canopy. Swept in the (out, up) plane, then turned to its angle.
 * Each of the four faces has its own vertices, so the edges stay crisp.
 */
function archGeometry({ width, depth, offset = 0, steps }) {
  const pts = [];
  const ground = 0;
  const knee = 1.2;
  const cx = 1.9;
  const a = LEG_R - cx;
  const b = CANOPY_BOTTOM + 0.3 - knee;
  for (let i = 0; i <= 3; i += 1) pts.push(new Vector2(LEG_R, ground + ((knee - ground) * i) / 3));
  for (let i = 1; i <= steps; i += 1) {
    const t = (i / steps) * ((86 * Math.PI) / 180);
    pts.push(new Vector2(cx + a * Math.cos(t), knee + b * Math.sin(t)));
  }
  // Out-facing normal at each point (in the out/up plane)
  const normals = pts.map((p, i) => {
    const q = pts[Math.min(i + 1, pts.length - 1)];
    const o = pts[Math.max(i - 1, 0)];
    const tx = q.x - o.x;
    const ty = q.y - o.y;
    const len = Math.hypot(tx, ty) || 1;
    return new Vector2(ty / len, -tx / len);
  });
  const centre = pts.map((p, i) => p.clone().addScaledVector(normals[i], offset));
  // corner(i, s, k): s = -1 inner / +1 outer, k = -1 / +1 across the band
  const corner = (i, s, k) => {
    const p = centre[i].clone().addScaledVector(normals[i], (s * depth) / 2);
    return [k * (width / 2), p.y, p.x]; // x: across, y: up, z: out (arch at angle 0 points to +z)
  };
  const positions = [];
  const faces = [
    [[1, -1], [1, 1]], // outer face
    [[-1, 1], [-1, -1]], // inner face
    [[-1, -1], [1, -1]], // one side
    [[1, 1], [-1, 1]], // other side
  ];
  for (const [[s0, k0], [s1, k1]] of faces) {
    for (let i = 0; i < pts.length - 1; i += 1) {
      const a0 = corner(i, s0, k0);
      const a1 = corner(i, s1, k1);
      const b0 = corner(i + 1, s0, k0);
      const b1 = corner(i + 1, s1, k1);
      positions.push(...a0, ...b0, ...a1, ...a1, ...b0, ...b1);
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

/** The white centre pole, with its twisted rope pattern */
function poleGeometry(lite) {
  const h = CANOPY_BOTTOM - FLOOR - PLINTH_H;
  const geo = new CylinderGeometry(0.3, 0.3, h, lite ? 40 : 72, lite ? 50 : 90, true);
  const pos = geo.attributes.position;
  const v = new Vector3();
  for (let i = 0; i < pos.count; i += 1) {
    v.fromBufferAttribute(pos, i);
    const theta = Math.atan2(v.z, v.x);
    const r = 0.29 + 0.045 * Math.max(0, Math.cos(5 * theta + v.y * 2.3));
    pos.setXYZ(i, Math.cos(theta) * r, v.y, Math.sin(theta) * r);
  }
  geo.computeVertexNormals();
  geo.translate(0, FLOOR + PLINTH_H + h / 2, 0);
  return geo;
}

/* ── The chowk ────────────────────────────────────────────────────────────────────────── */
function buildChowk(lite) {
  const chowk = new Group();
  const shadows = !lite;
  const add = (geo, mat, { cast = true, receive = true } = {}) => {
    const m = new Mesh(geo, mat);
    m.castShadow = shadows && cast;
    m.receiveShadow = shadows && receive;
    chowk.add(m);
    return m;
  };

  const white = new MeshStandardMaterial({ color: COLORS.white, roughness: 0.55 });
  const chrome = new MeshStandardMaterial({ color: COLORS.chrome, metalness: 0.95, roughness: 0.28 });
  const gold = new MeshStandardMaterial({ color: COLORS.gold, metalness: 1, roughness: 0.3 });
  const red = lite
    ? new MeshStandardMaterial({ color: COLORS.red, roughness: 0.3 })
    : new MeshPhysicalMaterial({ color: COLORS.red, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.18 });

  // Round base: tiled wall, navy edge, tiled floor with the blue ring
  add(new CylinderGeometry(R, R, BASE_H, 128, 1, true).translate(0, BASE_H / 2, 0), new MeshStandardMaterial({ map: wallTiles(), roughness: 0.7 }));
  add(new CylinderGeometry(R + 0.05, R + 0.05, 0.14, 128, 1, true).translate(0, BASE_H - 0.07, 0), new MeshStandardMaterial({ color: COLORS.navy, roughness: 0.45 }));
  add(new RingGeometry(R - 0.16, R + 0.05, 128).rotateX(-Math.PI / 2).translate(0, FLOOR + 0.002, 0), new MeshStandardMaterial({ color: COLORS.navy, roughness: 0.45 }));
  add(new CircleGeometry(R - 0.16, 128).rotateX(-Math.PI / 2).translate(0, FLOOR, 0), new MeshStandardMaterial({ map: floorTiles(lite ? 1024 : 2048), roughness: 0.6 }), { cast: false });

  // Raised step under the Oms, and the pole's collar
  add(new CylinderGeometry(PLINTH_R, PLINTH_R + 0.05, PLINTH_H, 96).translate(0, FLOOR + PLINTH_H / 2, 0), new MeshStandardMaterial({ color: COLORS.marble, roughness: 0.4 }));
  add(new CylinderGeometry(0.42, 0.46, 0.3, 40).translate(0, FLOOR + PLINTH_H + 0.15, 0), white);
  add(poleGeometry(lite), white);

  // Four red Oms round the pole, each facing out between two arches (so the front view looks one in the face)
  const om = omGeometry(lite);
  for (let i = 0; i < 4; i += 1) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    const m = add(om, red);
    m.rotation.y = a;
    m.position.set(Math.sin(a) * OM_OUT, FLOOR + PLINTH_H, Math.cos(a) * OM_OUT);
  }

  // Railing: bars, gold tips, rails, and the wavy rail between them
  const bars = lite ? 104 : 156;
  const bar = new InstancedMesh(new CylinderGeometry(0.022, 0.022, RAIL_H, lite ? 5 : 8), chrome, bars);
  const tips = new InstancedMesh(
    new LatheGeometry(
      [
        [0, 0],
        [0.035, 0],
        [0.03, 0.04],
        [0.065, 0.1],
        [0.06, 0.15],
        [0.025, 0.21],
        [0, 0.25],
      ].map(([x, y]) => new Vector2(x, y)),
      lite ? 8 : 14,
    ),
    gold,
    bars / 2,
  );
  const dummy = new Object3D();
  for (let i = 0; i < bars; i += 1) {
    const a = (i / bars) * Math.PI * 2;
    dummy.position.set(Math.sin(a) * RAIL_R, FLOOR + RAIL_H / 2, Math.cos(a) * RAIL_R);
    dummy.updateMatrix();
    bar.setMatrixAt(i, dummy.matrix);
    if (i % 2 === 0) {
      dummy.position.y = FLOOR + RAIL_H;
      dummy.updateMatrix();
      tips.setMatrixAt(i / 2, dummy.matrix);
    }
  }
  for (const m of [bar, tips]) {
    m.castShadow = shadows;
    chowk.add(m);
  }
  for (const h of [0.1, RAIL_H - 0.22, RAIL_H - 0.02]) {
    add(new TorusGeometry(RAIL_R, 0.026, 6, 200).rotateX(Math.PI / 2).translate(0, FLOOR + h, 0), chrome);
  }
  const waves = bars / 2;
  const wave = [];
  const per = lite ? 8 : 12;
  for (let i = 0; i < waves * per; i += 1) {
    const a = (i / (waves * per)) * Math.PI * 2;
    wave.push(new Vector3(Math.sin(a) * RAIL_R, FLOOR + 0.52 + 0.17 * Math.sin(a * waves), Math.cos(a) * RAIL_R));
  }
  add(new TubeGeometry(new CatmullRomCurve3(wave, true), waves * per, 0.017, 5, true), chrome);

  // Four white arches, each a broad band with a narrower one stepped out on top of it
  const steps = lite ? 36 : 64;
  const band = archGeometry({ width: 0.95, depth: 0.48, steps });
  const step = archGeometry({ width: 0.58, depth: 0.14, offset: 0.3, steps });
  const foot = new BoxGeometry(FOOT.w, FOOT.h, FOOT.d).translate(0, FOOT.h / 2, LEG_R);
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2;
    for (const g of [band, step, foot]) add(g, white).rotation.y = a;
  }

  // Canopy: the striped drum, its cream rim and the gravel top, with four lamps underneath
  add(new CylinderGeometry(CANOPY_R, CANOPY_R, CANOPY_H, 128, 1, true).translate(0, CANOPY_BOTTOM + CANOPY_H / 2, 0), new MeshStandardMaterial({ map: canopyBands(), roughness: 0.45 }));
  add(new CircleGeometry(CANOPY_R, 96).rotateX(Math.PI / 2).translate(0, CANOPY_BOTTOM, 0), white);
  add(new RingGeometry(CANOPY_R - 0.32, CANOPY_R, 128).rotateX(-Math.PI / 2).translate(0, CANOPY_TOP, 0), new MeshStandardMaterial({ color: '#efe3cf', roughness: 0.5 }));
  add(new CylinderGeometry(CANOPY_R - 0.32, CANOPY_R - 0.32, 0.06, 128, 1, true).translate(0, CANOPY_TOP - 0.03, 0), new MeshStandardMaterial({ color: '#efe3cf', roughness: 0.5, side: DoubleSide }), { cast: false });
  add(new CircleGeometry(CANOPY_R - 0.32, 128).rotateX(-Math.PI / 2).translate(0, CANOPY_TOP - 0.06, 0), new MeshStandardMaterial({ map: gravelTop(lite ? 1024 : 2048, lite ? 4500 : 30000), roughness: 0.9 }), { cast: false });

  const lampBody = new CylinderGeometry(0.1, 0.12, 0.26, 16);
  const lampGlass = new CircleGeometry(0.085, 16);
  const lampMat = new MeshStandardMaterial({ color: COLORS.lamp, metalness: 0.6, roughness: 0.4 });
  const glassMat = new MeshBasicMaterial({ color: '#ffe7a8' });
  for (let i = 0; i < 4; i += 1) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    const lamp = new Group();
    lamp.add(new Mesh(new CylinderGeometry(0.02, 0.02, 0.22, 6).translate(0, -0.11, 0), lampMat));
    const head = new Group();
    head.position.y = -0.26;
    head.rotation.x = -0.55; // tipped outwards
    head.add(new Mesh(lampBody, lampMat));
    head.add(new Mesh(lampGlass, glassMat).rotateX(Math.PI / 2).translateZ(0.131));
    lamp.add(head);
    lamp.position.set(Math.sin(a) * 1.55, CANOPY_BOTTOM, Math.cos(a) * 1.55);
    lamp.rotation.y = a;
    chowk.add(lamp);
  }
  return chowk;
}

/* ── Stage ────────────────────────────────────────────────────────────────────────────── */
export function createChowk(canvas, { lite = false, phone = false, onReady, onLost } = {}) {
  const highDpr = typeof window !== 'undefined' && (window.devicePixelRatio || 1) >= 2;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: !lite || !highDpr, powerPreference: 'high-performance' });
  // Reading back each shader's log makes the page wait for the GPU to finish compiling it
  renderer.debug.checkShaderErrors = false;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;
  if (!lite) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false; // nothing moves, so the shadows are drawn once
    renderer.shadowMap.needsUpdate = true;
  }

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04).texture;
  room.dispose?.();
  pmrem.dispose();
  scene.environment = env;
  scene.environmentIntensity = 0.55;

  scene.add(new HemisphereLight('#fff4e0', '#c8915e', 1.15));
  const sun = new DirectionalLight('#fff0d8', 2.3);
  sun.position.set(9, 17, 12);
  sun.target.position.set(0, 3, 0);
  scene.add(sun, sun.target);
  if (!lite) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 4, far: 50 });
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.02;
    sun.shadow.radius = 4;
  }
  const fill = new DirectionalLight('#ffd9b0', 0.7);
  fill.position.set(-12, 7, -8);
  scene.add(fill);
  // Warm light from the lamps under the canopy, falling on the Oms
  const lamps = new PointLight('#ffd08a', 9, 9, 1.6);
  lamps.position.set(0, CANOPY_BOTTOM - 0.5, 0);
  scene.add(lamps);

  scene.add(buildChowk(lite));
  const ground = new Mesh(new PlaneGeometry(17, 17).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: groundShade(), transparent: true, depthWrite: false }));
  ground.position.y = 0.005;
  scene.add(ground);
  if (!lite) {
    const catcher = new Mesh(new PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new ShadowMaterial({ color: '#5a2d10', opacity: 0.15 }));
    catcher.receiveShadow = true;
    scene.add(catcher);
  }

  /* Camera */
  const camera = new PerspectiveCamera(38, 1, 0.1, 200);
  const flight = (keys) => Object.fromEntries(CHANNELS.map((c) => [c, makeTrack(keys, c)]));
  const wide = flight(KEYS);
  const tall = phone ? flight(KEYS_PHONE) : wide;
  let tracks = wide;
  const target = new Vector3();
  const pos = new Vector3();
  let widen = 1;
  let lift = 0; // a phone held sideways: how far the whole-chowk views are raised, as a share of the height
  let size = [1, 1];

  function place(p) {
    const az = (tracks.az(p) * Math.PI) / 180;
    const dist = tracks.dist(p);
    target.set(0, tracks.ty(p), 0);
    pos.set(Math.sin(az) * dist, tracks.y(p), Math.cos(az) * dist);
    // On narrower screens stand further back, so the whole chowk still fits across
    const fit = tracks.fit(p);
    const k = 1 + (widen - 1) * fit;
    pos.sub(target).multiplyScalar(k).add(target);
    camera.position.copy(pos);
    camera.lookAt(target);
    if (lift) camera.setViewOffset(size[0], size[1], 0, lift * fit * size[1], size[0], size[1]);
  }

  // The chowk's foot, sampled: the round base's bottom edge and the bottom corners of the arches' feet
  const footing = [];
  for (let i = 0; i < 48; i += 1) {
    const a = (i / 48) * Math.PI * 2;
    footing.push(new Vector3(Math.sin(a) * R, 0, Math.cos(a) * R));
  }
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2;
    for (const x of [-FOOT.w / 2, FOOT.w / 2]) {
      for (const z of [LEG_R - FOOT.d / 2, LEG_R + FOOT.d / 2]) {
        footing.push(new Vector3(x * Math.cos(a) + z * Math.sin(a), 0, z * Math.cos(a) - x * Math.sin(a)));
      }
    }
  }
  const seen = new Vector3();
  function footline() {
    place(1);
    camera.updateMatrixWorld();
    let lowest = 1;
    for (const v of footing) lowest = Math.min(lowest, seen.copy(v).project(camera).y);
    place(now);
    return (1 - lowest) / 2;
  }

  function resize() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = camera.aspect < 1 ? 46 : 38;
    camera.updateProjectionMatrix();
    // A phone held sideways flies as a computer does
    tracks = camera.aspect < 1 ? tall : wide;
    // How much wider the view must be than on a landscape screen to show the chowk's full width
    const across = Math.tan(((camera.fov / 2) * Math.PI) / 180) * camera.aspect;
    const wanted = Math.tan((19 * Math.PI) / 180) * 1.1;
    widen = Math.max(1, wanted / across);
    // A phone held sideways has little height between the toran and the floating menu: the camera
    // stands back a little further and the view rises, so the menu and the caption under the chowk
    // stay clear of it
    lift = phone && camera.aspect >= 1 ? 0.06 : 0;
    if (lift) widen = 1.35;
    else camera.clearViewOffset();
    size = [w, h];
    dirty = true;
    wake();
  }

  /* Drawing: ease the camera towards the scroll position, and stop once it gets there */
  let goal = 0;
  let now = 0;
  let visible = false;
  let dirty = true;
  let raf = 0;
  let last = 0;
  let ready = false;
  let gone = false;
  // The shaders are compiled in the background (where the browser can) before the first frame, so
  // the page does not stand still while the GPU compiles them; nothing is drawn until then
  let compiled = false;
  const compiling = Promise.resolve()
    .then(() => renderer.compileAsync?.(scene, camera))
    .catch(() => {})
    .then(() => {
      compiled = true;
      if (!gone) {
        dirty = true;
        wake();
      }
    });

  function frame(t) {
    raf = 0;
    if (gone || !visible || !compiled) return;
    const dt = last ? Math.min(0.1, (t - last) / 1000) : 1 / 60;
    last = t;
    const gap = goal - now;
    if (Math.abs(gap) > 0.00005) {
      now += gap * (1 - Math.exp(-dt * 7));
      if (Math.abs(goal - now) < 0.00005) now = goal;
      dirty = true;
    }
    if (dirty) {
      place(now);
      renderer.render(scene, camera);
      dirty = false;
      if (!ready) {
        ready = true;
        onReady?.();
      }
      raf = requestAnimationFrame(frame);
    } else {
      last = 0;
    }
  }
  function wake() {
    if (!raf && visible && !gone) raf = requestAnimationFrame(frame);
  }

  const lost = (e) => {
    e.preventDefault();
    onLost?.();
  };
  canvas.addEventListener('webglcontextlost', lost);

  return {
    setTarget(p) {
      goal = Math.min(1, Math.max(0, p));
      if (!ready) now = goal; // the first frame starts where the page is, not from the top
      wake();
    },
    setVisible(v) {
      visible = v;
      if (v) {
        dirty = true;
        wake();
      }
    },
    resize,
    footline,
    /** Draws the first frame at once, off screen too, so the 3D is ready before the page reaches it */
    warm() {
      compiling.then(() => {
        if (ready || gone) return;
        place(now);
        renderer.render(scene, camera);
        ready = true;
        onReady?.();
      });
    },
    dispose() {
      gone = true;
      if (raf) cancelAnimationFrame(raf);
      canvas.removeEventListener('webglcontextlost', lost);
      scene.traverse((o) => {
        o.geometry?.dispose();
        const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
        for (const m of mats) {
          m.map?.dispose();
          m.dispose();
        }
      });
      env.dispose();
      renderer.dispose();
    },
  };
}
