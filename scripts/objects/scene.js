// The 3D objects, drawn with three.js. render.mjs runs this in a browser.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const NAVY = "#14264a", ORANGE = "#ff6b24", BLUE = "#3a4bd8", YELLOW = "#ffc21a", WHITE = "#fbfaf6", INK = "#15181f";
const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2, ...o });
const mesh = (geo, m, x = 0, y = 0, z = 0, r = [0, 0, 0]) => {
  const o = new THREE.Mesh(geo, typeof m === "string" ? mat(m) : m);
  o.position.set(x, y, z);
  o.rotation.set(...r);
  return o;
};
const box = (w, h, d, r = 0.08) => new RoundedBoxGeometry(w, h, d, 5, r);
const cyl = (a, b, h, s = 64) => new THREE.CylinderGeometry(a, b, h, s);
const ball = (r, ...a) => new THREE.SphereGeometry(r, 64, 48, ...a);
const group = (...c) => new THREE.Group().add(...c);
const P = Math.PI;
const picture = (w, h, draw) => {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return new THREE.MeshPhysicalMaterial({ map: t, transparent: true, roughness: 0.4 });
};
const mark = (g, x, y, s, a, b) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = a; g.fill(new Path2D("M3 5h14l12 11H15z"));
  g.fillStyle = b; g.fill(new Path2D("M15 16h14L17 27H3z"));
  g.restore();
};
/** Flat stripe round a body with rounded corners. */
const band = (w, d, r, h, y) => {
  const shape = new THREE.Shape(new THREE.Path().absarc(w / 2 - r, d / 2 - r, r, 0, P / 2).absarc(r - w / 2, d / 2 - r, r, P / 2, P).absarc(r - w / 2, r - d / 2, r, P, P * 1.5).absarc(w / 2 - r, r - d / 2, r, P * 1.5, P * 2).getPoints(16));
  return mesh(new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false }), INK, 0, y + h / 2, 0, [P / 2, 0, 0]);
};
const wheel = (x, y, z, r = 0.3) => group(
  mesh(new THREE.TorusGeometry(r * 0.75, r * 0.3, 20, 40), mat(INK, { roughness: 0.8, clearcoat: 0 }), x, y, z),
  mesh(cyl(r * 0.55, r * 0.55, r * 0.5), mat("#d9dce4", { metalness: 0.6 }), x, y, z, [P / 2, 0, 0]),
);
const tube = (pts, r, m) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 60, r, 16), m);

const objects = {
  carton: () => {
    const card = mat("#d98b4a", { roughness: 0.75, clearcoat: 0 });
    const g = group(
      mesh(box(2, 1.7, 2, 0.05), card),
      mesh(box(0.36, 1.72, 2.03, 0.02), mat("#f6d9b4", { roughness: 0.3 })),
      mesh(new THREE.PlaneGeometry(0.8, 0.8), picture(256, 256, (c) => {
        c.fillStyle = WHITE; c.fillRect(0, 0, 256, 256);
        c.fillStyle = INK; for (let x = 24, i = 0; x < 230; i++) { const w = 4 + ((i * 7) % 11); c.fillRect(x, 24, w, 96); x += w + 6; }
        c.font = "900 92px sans-serif"; c.fillText("LOS", 24, 220);
      }), 0.45, 0.2, 1.02),
      mesh(new THREE.PlaneGeometry(1, 1), picture(256, 256, (c) => mark(c, 0, 0, 8, "#4a2710", "#4a2710")), 1.01, 0, 0, [0, P / 2, 0]),
    );
    g.rotation.set(0.42, -0.62, 0.06);
    return g;
  },
  helmet: () => {
    const g = group(
      mesh(ball(1.2, 0, P * 2, 0, P * 0.68), mat(ORANGE, { side: THREE.DoubleSide, clearcoat: 1, roughness: 0.15 })),
      mesh(ball(1.24, P * 0.18, P * 0.64, P * 0.36, P * 0.24), mat("#1b2440", { clearcoat: 1, roughness: 0.05, metalness: 0.4, side: THREE.DoubleSide })),
      mesh(new THREE.TorusGeometry(0.98, 0.1, 20, 80), mat(INK), 0, -0.66, 0, [P / 2, 0, 0]),
      mesh(ball(1.22, P * 1.42, P * 0.16, 0, P * 0.6), mat(WHITE, { side: THREE.DoubleSide })),
    );
    g.children[1].rotation.y = 0;
    g.rotation.set(0.12, -0.6, 0.05);
    return g;
  },
  cone: () => group(
    mesh(box(2, 0.2, 2, 0.09), ORANGE, 0, -1.1),
    mesh(cyl(0.16, 0.78, 2.2), ORANGE, 0, 0.05),
    mesh(cyl(0.392, 0.53, 0.5), mat(WHITE, { roughness: 0.2 }), 0, 0.2),
    mesh(cyl(0.63, 0.7, 0.24), mat(WHITE, { roughness: 0.2 }), 0, -0.45),
  ).rotateX(0.32).rotateY(0.5).rotateZ(-0.14),
  pin: () => {
    const pts = [];
    for (let i = 0; i <= 40; i++) { const t = i / 40; const a = t * P * 0.66; pts.push(new THREE.Vector2(Math.sin(a) * 1, 0.55 + Math.cos(a) * 1)); }
    pts.push(new THREE.Vector2(0.06, -1.5), new THREE.Vector2(0, -1.52));
    const g = group(
      mesh(new THREE.LatheGeometry(pts, 80), mat(ORANGE, { clearcoat: 1, roughness: 0.18, side: THREE.DoubleSide })),
      mesh(ball(0.46), mat(WHITE), 0, 0.6, 0.72),
    );
    g.rotation.set(0.1, -0.35, 0.16);
    return g;
  },
  orb: () => group(
    mesh(ball(1.3), new THREE.MeshPhysicalMaterial({ color: "#6f7cf5", roughness: 0.04, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [200, 700], metalness: 0.35, transparent: true, opacity: 0.72 })),
    mesh(box(0.95, 0.8, 0.95, 0.06), mat("#ff8a4c"), 0, -0.05, 0, [0.4, 0.7, 0.1]),
  ),
  danfo: () => {
    const glass = mat("#1b2440", { clearcoat: 1, roughness: 0.08 });
    const g = group(
      mesh(box(3, 1.05, 1.3, 0.2), YELLOW, 0, -0.15),
      mesh(box(2.5, 0.85, 1.2, 0.24), YELLOW, -0.14, 0.62),
      band(3.03, 1.33, 0.22, 0.09, 0.12),
      band(3.03, 1.33, 0.22, 0.09, -0.12),
      ...[-0.95, -0.2, 0.52].map((x) => mesh(box(0.6, 0.42, 1.23, 0.08), glass, x, 0.66)),
      mesh(box(0.1, 0.5, 0.95, 0.05), glass, 1.08, 0.66),
      ...[0.42, -0.42].map((z) => mesh(ball(0.13), mat("#fff6d8", { emissive: "#ffe9a0", emissiveIntensity: 0.5 }), 1.47, -0.3, z)),
      ...[-0.9, 0.9].flatMap((x) => [0.6, -0.6].map((z) => wheel(x, -0.68, z, 0.34))),
      mesh(box(1.4, 0.26, 0.8, 0.06), "#d98b4a", -0.3, 1.16),
    );
    g.rotation.set(0.28, -0.62, 0.02);
    return g;
  },
  phone: () => {
    const g = group(
      mesh(box(1.4, 2.7, 0.22, 0.1), mat(NAVY, { metalness: 0.4 })),
      mesh(new THREE.PlaneGeometry(1.24, 2.5), picture(496, 1000, (c, w, h) => {
        c.fillStyle = "#e8ebff"; c.beginPath(); c.roundRect(0, 0, w, h, 50); c.fill();
        c.strokeStyle = "#fff"; c.lineWidth = 40; c.beginPath(); c.moveTo(0, 300); c.lineTo(w, 180); c.moveTo(120, 0); c.lineTo(200, h); c.moveTo(0, 700); c.lineTo(w, 560); c.stroke();
        c.strokeStyle = BLUE; c.lineWidth = 32; c.lineCap = "round"; c.beginPath(); c.moveTo(180, 800); c.bezierCurveTo(140, 500, 420, 620, 350, 260); c.stroke();
        c.fillStyle = BLUE; c.beginPath(); c.arc(180, 800, 44, 0, 7); c.fill();
        c.fillStyle = ORANGE; c.beginPath(); c.arc(350, 240, 74, 0, 7); c.fill();
        c.fillStyle = "#fff"; c.beginPath(); c.arc(350, 240, 28, 0, 7); c.fill();
      }), 0, 0, 0.116),
    );
    g.rotation.set(0.1, 0.42, -0.2);
    return g;
  },
  stopwatch: () => {
    const steel = mat("#c9cfdc", { metalness: 0.85, roughness: 0.2 });
    const g = group(
      mesh(cyl(1.15, 1.15, 0.42), steel, 0, 0, 0, [P / 2, 0, 0]),
      mesh(new THREE.TorusGeometry(1.1, 0.13, 24, 90), mat(ORANGE), 0, 0, 0.18),
      mesh(new THREE.CircleGeometry(1.02, 64), picture(512, 512, (c) => {
        c.fillStyle = WHITE; c.beginPath(); c.arc(256, 256, 256, 0, 7); c.fill();
        c.translate(256, 256);
        for (let i = 0; i < 12; i++) { c.fillStyle = INK; c.fillRect(-7, -232, 14, i % 3 ? 34 : 60); c.rotate(P / 6); }
        c.fillStyle = "rgba(255,107,36,.35)"; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 160, -P / 2, 0.5); c.fill();
      }), 0, 0, 0.22),
      mesh(box(0.09, 0.8, 0.06, 0.02), NAVY, 0.28, -0.16, 0.27, [0, 0, 1.05]),
      mesh(ball(0.12), NAVY, 0, 0, 0.27),
      mesh(cyl(0.16, 0.16, 0.36), steel, 0, 1.3),
      mesh(cyl(0.27, 0.27, 0.24), ORANGE, 0, 1.54),
    );
    g.rotation.set(0.08, 0.45, 0.14);
    return g;
  },
  rider: () => {
    const dark = mat("#3b2204");
    const g = group(
      mesh(ball(1.15), mat("#ffc933", { clearcoat: 1, roughness: 0.2 })),
      mesh(ball(1.2, 0, P * 2, 0, P * 0.4), mat(NAVY, { clearcoat: 1, side: THREE.DoubleSide }), 0, 0.06, 0, [-0.12, 0, 0]),
      mesh(cyl(0.98, 1.02, 0.1), NAVY, 0, 0.47, 0.5, [0.1, 0, 0]),
      ...[-0.36, 0.36].map((x) => { const e = mesh(ball(0.13), dark, x, 0.12, 1.06); e.scale.set(1, 1.5, 0.6); return e; }),
      tube([[-0.52, -0.22, 1.0], [-0.3, -0.5, 1.02], [0, -0.6, 1.0], [0.3, -0.5, 1.02], [0.52, -0.22, 1.0]], 0.07, dark),
      mesh(new THREE.PlaneGeometry(0.5, 0.5), picture(128, 128, (c) => mark(c, 0, 0, 4, ORANGE, WHITE)), 0, 0.82, 0.9, [-0.75, 0, 0]),
    );
    g.rotation.set(0.1, -0.28, 0.12);
    return g;
  },
  truck: () => {
    const glass = mat("#1b2440", { clearcoat: 1, roughness: 0.08 });
    const g = group(
      mesh(box(2.1, 1.5, 1.25, 0.08), ORANGE, -0.55, 0.32),
      mesh(box(0.95, 1.1, 1.2, 0.16), WHITE, 1.08, 0.1),
      mesh(box(0.5, 0.42, 1.23, 0.08), glass, 1.22, 0.34),
      mesh(box(0.08, 0.44, 0.98, 0.04), glass, 1.54, 0.34),
      mesh(box(3.1, 0.18, 1.1, 0.05), NAVY, 0, -0.5),
      mesh(new THREE.PlaneGeometry(1.1, 1.1), picture(256, 256, (c) => mark(c, 0, 0, 8, WHITE, NAVY)), -0.55, 0.32, 0.632),
      ...[-1.05, 1].flatMap((x) => [0.58, -0.58].map((z) => wheel(x, -0.66, z, 0.33))),
    );
    g.rotation.set(0.28, -0.6, 0.02);
    return g;
  },
  coin: () => {
    const gold = mat("#ffc53a", { metalness: 0.55, roughness: 0.22 });
    const dark = mat("#c47d08", { metalness: 0.6, roughness: 0.3 });
    const bar = (w, h, x, y, r = 0) => mesh(box(w, h, 0.12, 0.03), dark, x, y, 0.17, [0, 0, r]);
    const g = group(
      mesh(cyl(1.2, 1.2, 0.3, 90), gold, 0, 0, 0, [P / 2, 0, 0]),
      mesh(new THREE.TorusGeometry(1.1, 0.12, 24, 90), gold, 0, 0, 0.12),
      bar(0.17, 1.1, -0.36, 0), bar(0.17, 1.1, 0.36, 0), bar(0.17, 1.24, 0, 0, 0.6), bar(1.2, 0.12, 0, 0.13), bar(1.2, 0.12, 0, -0.13),
    );
    g.rotation.set(0.12, -0.55, 0.12);
    return g;
  },
  scanner: () => {
    const g = group(
      mesh(box(1.1, 0.8, 1.7, 0.24), mat("#e6e1d3"), 0, 0.7, 0),
      mesh(box(1, 0.5, 0.2, 0.08), mat("#2a1020", { emissive: "#ff2a1a", emissiveIntensity: 0.55, clearcoat: 1 }), 0, 0.72, 0.84),
      mesh(box(0.6, 1.8, 0.66, 0.22), mat("#e6e1d3"), 0, -0.4, -0.35, [0.28, 0, 0]),
      mesh(box(0.24, 0.46, 0.24, 0.08), ORANGE, 0, -0.05, 0.12, [0.2, 0, 0]),
      mesh(box(0.7, 0.08, 0.5, 0.04), NAVY, 0, 1.1, -0.2),
    );
    g.rotation.set(0.12, 0.85, -0.08);
    return g;
  },
};

// Road vehicles for the hero, facing +x with the ground at y = -1. Each is rendered from many headings.
const shine = () => mat("#1b2440", { clearcoat: 1, roughness: 0.08 });
const lamps = (x, y, z) => [z, -z].map((k) => mesh(ball(0.11), mat("#fff6d8", { emissive: "#ffe9a0", emissiveIntensity: 0.5 }), x, y, k));
const logo = (size, x, y, z, a, b) => [
  mesh(new THREE.PlaneGeometry(size, size), picture(256, 256, (c) => mark(c, 0, 0, 8, a, b)), x, y, z),
  // Mirrored on the far side so the arrow still points forward
  mesh(new THREE.PlaneGeometry(size, size), picture(256, 256, (c) => { c.translate(256, 0); c.scale(-1, 1); mark(c, 0, 0, 8, a, b); }), x, y, -z, [0, P, 0]),
];
const vehicles = {
  truck: () => objects.truck(),
  danfo: () => objects.danfo(),
  lorry: () => group(
    mesh(box(3.5, 1.65, 1.35, 0.07), WHITE, -0.95, 0.42),
    mesh(box(3.52, 0.34, 1.37, 0.05), BLUE, -0.95, -0.2),
    ...logo(1.05, -0.95, 0.62, 0.682, ORANGE, NAVY),
    mesh(box(1, 1.45, 1.28, 0.18), BLUE, 1.5, 0.2),
    mesh(box(0.55, 0.28, 1.1, 0.12), BLUE, 1.38, 1.02),
    mesh(box(0.46, 0.44, 1.31, 0.08), shine(), 1.6, 0.5),
    mesh(box(0.08, 0.5, 1.04, 0.04), shine(), 1.98, 0.48),
    ...lamps(1.98, -0.24, 0.46),
    mesh(box(4.4, 0.16, 1.1, 0.05), INK, -0.35, -0.52),
    ...[-2.25, -1.6, 0.75, 1.5].flatMap((x) => [0.58, -0.58].map((z) => wheel(x, -0.68, z, 0.32))),
  ),
  car: () => group(
    mesh(box(2.9, 0.62, 1.3, 0.24), ORANGE, 0, -0.38),
    mesh(box(1.55, 0.66, 1.14, 0.28), ORANGE, -0.16, 0.1),
    mesh(box(0.62, 0.36, 1.17, 0.09), shine(), -0.5, 0.13),
    mesh(box(0.56, 0.36, 1.17, 0.09), shine(), 0.18, 0.13),
    mesh(box(0.1, 0.38, 0.92, 0.05), shine(), 0.6, 0.12, 0, [0, 0, 0.42]),
    mesh(box(0.1, 0.36, 0.9, 0.05), shine(), -0.92, 0.13, 0, [0, 0, -0.3]),
    ...lamps(1.42, -0.36, 0.42),
    mesh(box(0.9, 0.44, 0.8, 0.05), "#d98b4a", -0.16, 0.66),
    mesh(box(0.16, 0.45, 0.82, 0.02), "#f6d9b4", -0.16, 0.66),
    ...[-0.88, 0.88].flatMap((x) => [0.6, -0.6].map((z) => wheel(x, -0.69, z, 0.31))),
  ),
  bicycle: () => {
    const frame = mat(BLUE, { metalness: 0.3 });
    const skin = mat("#6b3f25", { roughness: 0.55, clearcoat: 0.1 });
    const shirt = mat(ORANGE, { roughness: 0.6, clearcoat: 0.1 });
    const jeans = mat(NAVY, { roughness: 0.7, clearcoat: 0 });
    const hoop = (x) => [
      mesh(new THREE.TorusGeometry(0.47, 0.07, 18, 60), mat(INK, { roughness: 0.8, clearcoat: 0 }), x, -0.46, 0),
      mesh(new THREE.TorusGeometry(0.4, 0.025, 12, 60), mat("#d9dce4", { metalness: 0.6 }), x, -0.46, 0),
      ...[0, 1, 2, 3].map((k) => mesh(cyl(0.012, 0.012, 0.8, 8), mat("#d9dce4"), x, -0.46, 0, [0, 0, (k * P) / 4])),
    ];
    return group(
      ...hoop(-0.85), ...hoop(0.85),
      tube([[-0.85, -0.46, 0], [-0.45, -0.48, 0], [-0.05, -0.5, 0]], 0.045, frame),
      tube([[-0.05, -0.5, 0], [-0.18, -0.1, 0], [-0.32, 0.28, 0]], 0.05, frame),
      tube([[-0.05, -0.5, 0], [0.3, -0.1, 0], [0.62, 0.24, 0]], 0.05, frame),
      tube([[-0.28, 0.16, 0], [0.16, 0.2, 0], [0.62, 0.24, 0]], 0.05, frame),
      tube([[0.58, 0.42, 0], [0.7, 0, 0], [0.85, -0.46, 0]], 0.045, frame),
      tube([[0.52, 0.48, 0.34], [0.6, 0.5, 0.16], [0.6, 0.5, -0.16], [0.52, 0.48, -0.34]], 0.04, INK),
      mesh(box(0.4, 0.1, 0.22, 0.05), INK, -0.34, 0.34),
      // Rider
      tube([[-0.3, 0.44, 0], [-0.18, 0.8, 0], [0.02, 1.12, 0]], 0.25, shirt),
      ...[0.17, -0.17].flatMap((z, i) => [
        tube([[-0.26, 0.42, z], [0.2, i ? 0.2 : 0.34, z], [i ? 0.06 : 0.14, i ? -0.32 : -0.12, z], [i ? -0.02 : 0.05, i ? -0.64 : -0.36, z]], 0.115, jeans),
        mesh(box(0.34, 0.12, 0.17, 0.05), WHITE, i ? 0.05 : 0.12, i ? -0.72 : -0.44, z),
        tube([[0.02, 1.06, z * 1.4], [0.28, 0.78, z * 1.9], [0.54, 0.54, z * 1.8]], 0.08, skin),
      ]),
      mesh(ball(0.25), skin, 0.16, 1.5),
      mesh(ball(0.31, 0, P * 2, 0, P * 0.55), mat(WHITE, { clearcoat: 1, side: THREE.DoubleSide }), 0.13, 1.54, 0, [0, 0, -0.1]),
      // Delivery bag
      mesh(box(0.8, 0.8, 0.84, 0.08), ORANGE, -0.84, 0.72),
      mesh(box(0.82, 0.1, 0.86, 0.03), NAVY, -0.84, 0.98),
      ...logo(0.5, -0.84, 0.66, 0.425, WHITE, NAVY),
    );
  },
};

const SIZE = 640;
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(SIZE, SIZE);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture;
window.objectNames = Object.keys(objects);
window.renderObject = (name) => {
  const scene = new THREE.Scene();
  scene.environment = env;
  scene.environmentIntensity = 0.75;
  const key = new THREE.DirectionalLight("#fff4e6", 2.2);
  key.position.set(-3, 5, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
  scene.add(key);
  const o = objects[name]();
  o.traverse((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = !m.material.transparent; });
  scene.add(o);
  const bounds = new THREE.Box3().setFromObject(o, true);
  const c = bounds.getCenter(new THREE.Vector3());
  const s = bounds.getSize(new THREE.Vector3());
  const half = (Math.max(s.x, s.y) / 2) * 1.05;
  const cam = new THREE.PerspectiveCamera((2 * Math.atan(half / 9) * 180) / Math.PI, 1, 0.1, 50);
  cam.position.set(c.x, c.y, c.z + s.z / 2 + 9);
  renderer.render(scene, cam);
  return renderer.domElement.toDataURL("image/png");
};

// One square frame per heading, in degrees clockwise on screen (0 drives right, positive drives down).
// The camera looks down at 35 degrees. The wheels touch the ground 68% of the way down the frame.
const PITCH = (35 * P) / 180;
window.vehicleNames = Object.keys(vehicles);
window.renderVehicle = (name, headings, size) => {
  const scene = new THREE.Scene();
  scene.environment = env;
  scene.environmentIntensity = 0.8;
  const key = new THREE.DirectionalLight("#fff4e6", 2.3);
  key.position.set(-2, 9, 3.4);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.normalBias = 0.03;
  key.shadow.radius = 6;
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
  const o = vehicles[name]();
  o.rotation.set(0, 0, 0);
  o.traverse((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = !m.material.transparent; });
  const ground = mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.2 }), 0, -1.02, 0, [-P / 2, 0, 0]);
  ground.receiveShadow = true;
  scene.add(key, o, ground);
  const s = new THREE.Box3().setFromObject(o, true).getSize(new THREE.Vector3());
  const half = Math.max(Math.hypot(s.x, s.z) / 2 + 0.32, 2.12);
  const floor = -Math.cos(PITCH);
  const cam = new THREE.OrthographicCamera(-half, half, floor + half * 1.36, floor - half * 0.64, 0.1, 60);
  cam.position.set(0, Math.sin(PITCH) * 20, Math.cos(PITCH) * 20);
  cam.lookAt(0, 0, 0);
  renderer.setSize(size, size);
  const strip = document.createElement("canvas");
  strip.width = size * headings.length;
  strip.height = size;
  headings.forEach((deg, i) => {
    const a = (deg * P) / 180;
    o.rotation.y = Math.atan2(-Math.sin(a) / Math.sin(PITCH), Math.cos(a));
    renderer.render(scene, cam);
    strip.getContext("2d").drawImage(renderer.domElement, i * size, 0);
  });
  return { url: strip.toDataURL("image/png"), half };
};
