// Draws the hillside that rises over the hero on scroll: public/art/hill.svg and hill-dark.svg.
// Run `node scripts/hill.mjs` after changing it.
import { writeFileSync } from "node:fs";

const W = 1600;
const H = 560;
const INK = "#101d35";
const BLUE = "#3a4bd8";
const SUN = "#ff8a4c";
const PAPER = "#ffffff";

let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const between = (a, b) => a + rnd() * (b - a);
const n = (v) => +v.toFixed(1);

// Round dots are zero-length strokes, grouped by size and colour to keep the file small.
const flush = (groups) =>
  Object.entries(groups)
    .map(([key, d]) => {
      const [color, size] = key.split("|");
      return `<path stroke="${color}" stroke-width="${size}" d="${d}"/>`;
    })
    .join("");
const dot = (groups, color, size, x, y) => {
  const key = `${color}|${Math.round(size * 2) / 2}`;
  groups[key] = (groups[key] || "") + `M${n(x)} ${n(y)}h0`;
};

/** Engraved foliage: ink blobs with paper flecks on the lit side. */
function bush(cx, cy, r) {
  let ink = "";
  let light = "";
  for (let i = 0; i < r * 3.2; i++) {
    const a = between(0, Math.PI * 2);
    const d = r * Math.sqrt(rnd());
    const x = cx + Math.cos(a) * d * 1.25;
    const y = cy + Math.sin(a) * d * 0.85;
    ink += `M${n(x)} ${n(y)}h0`;
    if (rnd() < 0.62 - ((x - cx) / r) * 0.28 - ((y - cy) / r) * 0.35) light += `M${n(x)} ${n(y)}l${n(between(1.5, 4))} ${n(between(-3, 0))}`;
  }
  return `<path stroke="${INK}" stroke-width="14" d="${ink}"/><path stroke="${PAPER}" stroke-width="1.7" d="${light}"/>`;
}
function tree(x, y, r) {
  return `<path fill="${INK}" d="M${x - 5} ${H}l2-${H - y}h6l3 ${H - y}z"/>${bush(x, y, r)}${bush(x - r * 0.75, y + r * 0.4, r * 0.62)}${bush(x + r * 0.8, y + r * 0.34, r * 0.66)}`;
}
function palm(x, y, lean, s) {
  const fronds = [-172, -148, -118, -90, -62, -32, -8, 18, 162];
  let leaves = "";
  let ribs = "";
  for (const deg of fronds) {
    const a = (deg * Math.PI) / 180;
    const len = s * between(0.88, 1.08);
    let [px, py] = [x, y];
    for (let t = 0.06; t <= 1; t += 0.045) {
      const fx = x + Math.cos(a) * len * t;
      const fy = y + Math.sin(a) * len * t * 0.72 + t * t * len * 0.62;
      ribs += `M${n(px)} ${n(py)}L${n(fx)} ${n(fy)}`;
      const l = s * 0.27 * Math.sin(Math.PI * Math.min(1, t + 0.12));
      leaves += `M${n(fx)} ${n(fy)}l${n(Math.cos(a) * l * 0.45 - 2)} ${n(l)}M${n(fx)} ${n(fy)}l${n(Math.cos(a) * l * 0.75)} ${n(-l * 0.32 + l * t * 0.8)}`;
      [px, py] = [fx, fy];
    }
  }
  const bx = x - lean;
  let rings = "";
  for (let t = 0.05; t < 1; t += 0.035) rings += `M${n(x - lean * t * t - 4)} ${n(y + (H - y) * t)}l8 3`;
  return `<path stroke="${INK}" stroke-width="10" fill="none" d="M${x} ${y}Q${x} ${(y + H) / 2} ${bx} ${H}"/><path stroke="${PAPER}" stroke-width="1.5" d="${rings}"/>
<path stroke="${INK}" stroke-width="2.6" d="${ribs}"/><path stroke="${INK}" stroke-width="2.2" d="${leaves}"/><circle cx="${x - 5}" cy="${y + 7}" r="5" fill="${SUN}" stroke="${INK}" stroke-width="2"/><circle cx="${x + 6}" cy="${y + 8}" r="5" fill="${SUN}" stroke="${INK}" stroke-width="2"/>`;
}
const svg = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" fill="none" stroke-linecap="round">${body.replace(/\n/g, "")}</svg>`;

// ---------- Hill ----------
const HILL = "#ffb884";
const HILL_H = 680;
const SOLID = 530; // below this the hill breaks up into dots
/** Skyline of the hill: high shoulders, low in the middle. `d` moves it down the slope. */
const ridge = (x, d = 0) => {
  const t = (x - 880) / 880;
  return 292 - 104 * Math.abs(t) ** 1.7 + Math.sin(x / 90) * 5 + Math.sin(x / 37) * 2 + d * (1 + t * 0.18);
};
const along = (d, x1 = -10, x2 = W + 10, step = 20) => {
  let p = "";
  for (let x = x1; x <= x2; x += step) p += `${p ? "L" : "M"}${n(x)} ${n(ridge(x, d))}`;
  return p;
};
const dissolve = {};
for (let y = SOLID, r = 0; y < HILL_H; y += 7, r++) {
  const size = 11.5 * (1 - (y - SOLID) / (HILL_H - SOLID)) ** 0.8;
  if (size > 0.9) for (let x = (r % 2) * 4; x <= W; x += 8) dot(dissolve, HILL, size, x, y);
}
let folds = "";
for (const [d, x1, x2] of [[34, 60, 520], [52, 700, 1180], [70, 1240, 1560], [96, 240, 760], [128, 900, 1420], [160, 40, 420], [190, 560, 1000], [214, 1120, 1540]])
  folds += along(d, x1, x2);
let grass = "";
let lit = "";
const flowers = {};
for (let i = 0; i < 620; i++) {
  const x = between(0, W);
  const y = ridge(x, 14 + rnd() ** 0.8 * 270);
  if (y > SOLID + 40) continue;
  const h = 6 + ((y - 190) / 340) * 16;
  for (let k = -1; k <= 1; k++) grass += `M${n(x + k * 2.4)} ${n(y)}q${n(k * 1.5)} ${n(-h * 0.6)} ${n(k * h * 0.36 + 2)} ${n(-h + Math.abs(k) * 3)}`;
  if (i % 3 === 0) lit += `M${n(x + 14)} ${n(y - 2)}l${n(between(8, 22))} ${n(between(-2, 2))}`;
  if (i % 7 === 0) dot(flowers, i % 2 ? BLUE : PAPER, 5.5, x + 6, y - h - 1);
}
const milestone = (x, y) =>
  `<g transform="translate(${x} ${y})" stroke="${INK}" stroke-width="2.4"><path fill="${PAPER}" d="M-20 0v-40q0-20 20-20t20 20V0z"/><path fill="${SUN}" d="M-20-38q0-22 20-22t20 22z"/></g>
<path fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" d="M${x - 12} ${y - 26}v14h6M${x - 3} ${y - 12}l4-14 4 14m-7-5h6M${x + 14} ${y - 24}q-6-4-7 5t7 6v-5h-3"/>`;

const hill =
  tree(150, 168, 46) +
  tree(52, 138, 62) +
  palm(268, 78, 30, 82) +
  tree(1448, 150, 42) +
  tree(1552, 118, 64) +
  palm(1346, 66, -28, 86) +
  `<path fill="${PAPER}" d="M-10 ${SOLID - 4}H${W + 10}V${HILL_H + 4}H-10z"/>` + // hides the hero behind the dots
  flush(dissolve) +
  `<path fill="${HILL}" d="${along(0)}V${SOLID}H-10z"/>` +
  `<path stroke="${INK}" stroke-width="3" stroke-linejoin="round" d="${along(0)}"/>` +
  `<path stroke="${INK}" stroke-width="1.6" stroke-dasharray="46 9 14 9" d="${folds}"/>` +
  `<path stroke="${PAPER}" stroke-width="2.2" d="${lit}"/>` +
  milestone(1030, 334) +
  `<path stroke="${INK}" stroke-width="1.7" d="${grass}"/>` +
  flush(flowers);

const night = { [INK]: "#b9c6e6", [BLUE]: "#5b69e0", [SUN]: "#ff8a4c", [PAPER]: "#0b1220", [HILL]: "#1b2a49" };
const save = (name, art) => {
  writeFileSync(`public/art/${name}.svg`, art);
  writeFileSync(`public/art/${name}-dark.svg`, art.replace(/#[0-9a-f]{6}/g, (c) => night[c] ?? c));
};
save("hill", svg(hill).replace(`0 0 ${W} ${H}`, `0 0 ${W} ${HILL_H}`));
