// Draws the hero panorama. Run `node scripts/skyline.mjs` after changing it.
// Writes public/art/skyline.svg (the city) and hill.svg (the hillside that rises over it on scroll).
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

/** Distant building made of halftone dots, with some windows missing. */
function dotTower(g, color, x, top, cols, { pitch = 8, size = 6, crown = 0, gaps = 0.07 } = {}) {
  for (let y = top, r = 0; y < 440; y += pitch, r++) {
    const inset = r < crown * 3 ? Math.ceil((crown * 3 - r) / 3) : 0;
    for (let c = inset; c < cols - inset; c++) {
      const fade = Math.min(1, 0.72 + r * 0.012);
      if (rnd() > gaps + (r % 4 === 3 ? 0.12 : 0)) dot(g, color, size * fade, x + c * pitch, y);
    }
  }
}

function cloud(g, cx, cy, rx, ry) {
  for (let y = -ry, r = 0; y <= ry; y += 7, r++)
    for (let x = -rx + (r % 2) * 3.5; x <= rx; x += 7) {
      const d = 1 - ((x / rx) ** 2 + (y / ry) ** 2) + Math.sin(x / 23 + cy) * 0.18;
      const size = Math.min(6, d * 7.5);
      if (size > 0.8) dot(g, BLUE, size, cx + x, cy + y);
    }
}

/** Near building: solid ink with paper-coloured windows. */
function inkTower(x, top, w, { cell = 10, mast = 0, stripes = false, base = 470 } = {}) {
  let s = `<path fill="${INK}" d="M${x} ${base}V${top}H${x + w}V${base}z"/>`;
  if (mast) s += `<path stroke="${INK}" stroke-width="2.5" d="M${x + w * 0.35} ${top}v-${mast}M${x + w * 0.6} ${top}v-${mast * 0.6}M${x + w * 0.35 - 7} ${top - mast * 0.55}h14"/>`;
  s += `<path fill="${INK}" d="M${x - 5} ${top}h${w + 10}v7h-${w + 10}z"/>`;
  if (stripes) {
    let d = "";
    for (let i = x + 8; i < x + w - 4; i += 8) d += `M${i} ${top + 16}V${base}`;
    return s + `<path stroke="${PAPER}" stroke-width="2.6" d="${d}"/>`;
  }
  let d = "";
  for (let y = top + 18; y < base; y += cell)
    for (let i = x + 9; i < x + w - 5; i += cell) if (rnd() > 0.16) d += `M${n(i)} ${n(y)}h3.4`;
  return s + `<path stroke="${PAPER}" stroke-width="4.4" stroke-linecap="butt" d="${d}"/>`;
}

/** Fine ink hatching. */
const hatch = (x1, x2, y1, y2, step, slope = 0) => {
  let d = "";
  for (let x = x1; x < x2; x += step) d += `M${n(x)} ${y1}L${n(x + slope)} ${y2}`;
  return d;
};

/** National Arts Theatre, Iganmu: the sweeping cap-shaped roof. */
function theatre(x, y) {
  return `<g transform="translate(${x} ${y})" stroke="${INK}" stroke-width="2.4" fill="${PAPER}">
<path d="M34 78h222v72H34z"/><path fill="none" stroke-width="3.4" d="${hatch(42, 254, 80, 150, 9)}"/>
<path d="M0 46C40 8 92 0 145 0s105 8 145 46c-10 20-22 28-34 34-34-14-70-18-111-18S68 66 34 80C22 74 10 66 0 46z"/>
<path fill="none" stroke-width="1.5" d="${Array.from({ length: 21 }, (_, i) => { const t = (i - 10) / 10; return `M${n(145 + t * 118)} ${n(6 + t * t * 30)}L${n(145 + t * 108)} ${n(62 + t * t * 14)}`; }).join("")}"/>
<path fill="${INK}" d="M0 46C52 30 98 26 145 26s93 4 145 20c-3 6-6 10-9 14C240 44 196 38 145 38S50 44 9 60C6 56 3 52 0 46z"/>
<path d="M14 150h262v10H14zM2 160h286v12H2z"/></g>`;
}

/** Cable-stayed bridge in the spirit of Lekki-Ikoyi. The deck line is y = 408 - 0.035x. */
export const deckY = (x) => 408 - 0.035 * x;
function bridge() {
  const px = 985;
  const top = 128;
  const base = deckY(px);
  let cables = "";
  for (let i = 1; i <= 13; i++) {
    const y = top + 14 + i * 9;
    for (const side of [-1, 1]) {
      const x = px + side * (52 + i * 34);
      cables += `M${px} ${n(y)}L${x} ${n(deckY(x))}`;
    }
  }
  let piers = "";
  let shade = "";
  for (const x of [90, 330, 560, 1410]) {
    const y = deckY(x) + 14;
    piers += `M${x - 34} ${n(y)}h68l-14 20v${n(H - y - 20)}h-40v-${n(H - y - 20)}z`;
    shade += hatch(x + 4, x + 19, n(y + 22), H, 4);
  }
  return `<path stroke="${INK}" stroke-width="1.5" d="${cables}"/>
<g stroke="${INK}" stroke-width="2.4"><path fill="${PAPER}" d="${piers}"/>
<path fill="${PAPER}" d="M${px - 11} ${top}h22l6 ${n(base - top)}h30l-22 ${n(H - base)}h-50l-22-${n(H - base)}h30z"/></g>
<path stroke="${INK}" stroke-width="1.6" d="${shade}${hatch(px + 2, px + 14, top + 6, n(base), 4, 2)}${hatch(px + 4, px + 26, n(base + 22), H, 4, -1)}"/>
<path fill="${SUN}" stroke="${INK}" stroke-width="2" d="M${px - 11} ${top + 20}h22v12h-22zM${px - 12} ${top + 44}h24v12h-24z"/>
<path fill="${PAPER}" stroke="${INK}" stroke-width="2.4" d="M-10 ${n(deckY(-10))}L1610 ${n(deckY(1610))}v17L-10 ${n(deckY(-10) + 17)}z"/>
<path stroke="${INK}" stroke-width="1.6" d="${Array.from({ length: 180 }, (_, i) => `M${i * 9} ${n(deckY(i * 9) + 9)}v7`).join("")}"/>
<path stroke="${INK}" stroke-width="2" d="M-10 ${n(deckY(-10) + 8)}L1610 ${n(deckY(1610) + 8)}"/>`;
}

function lagoon(g) {
  for (let y = 474, r = 0; y < H; y += 9, r++)
    for (let x = (r % 2) * 5; x < W; x += 10) {
      const v = Math.sin(x / 47 + r * 1.3) + Math.sin(x / 19 - r * 0.9) * 0.6;
      const size = 2.6 + v * 1.5 + r * 0.22;
      if (size > 1.4) dot(g, BLUE, Math.min(size, 6), x, y);
    }
}

function canoe(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path fill="${INK}" d="M0 0c30 12 100 12 136-4-10 18-28 24-62 24S14 16 0 0z"/>
<path fill="${INK}" d="M88-2l3-22c1-7 12-7 13 0l3 21z"/><circle cx="97" cy="-34" r="6"/><path fill="${SUN}" stroke="${INK}" stroke-width="2" d="M84-36c6-8 20-8 26 0z"/>
<path stroke="${INK}" stroke-width="2.6" d="M118-52L78 26M103-20l8-14"/><path fill="${SUN}" stroke="${INK}" stroke-width="2" d="M36 5v-15h18v16zM56 6v-22h20v22z"/></g>`;
}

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
const bird = (x, y, s) => `M${x} ${y}q${6 * s}-${7 * s} ${12 * s} 0q${6 * s}-${7 * s} ${12 * s} 0`;
const spark = (x, y, r = 9) => `M${x} ${y - r}q1 ${r - 1} ${r} ${r}q-${r - 1} 1-${r} ${r}q-1-${r - 1}-${r}-${r}q${r - 1}-1 ${r}-${r}z`;

const svg = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" fill="none" stroke-linecap="round">${body.replace(/\n/g, "")}</svg>`;

// ---------- Back ----------
const sky = {};
cloud(sky, 400, 62, 150, 36);
cloud(sky, 1190, 58, 125, 30);
cloud(sky, 120, 150, 90, 22);
const far = {};
dotTower(far, BLUE, 10, 270, 9);
dotTower(far, INK, 92, 214, 8, { crown: 1 });
dotTower(far, BLUE, 262, 236, 8);
dotTower(far, INK, 330, 188, 10, { crown: 2 });
dotTower(far, BLUE, 560, 262, 8);
dotTower(far, INK, 618, 224, 7, { crown: 2 });
dotTower(far, BLUE, 1120, 168, 7);
dotTower(far, BLUE, 1180, 232, 9);
dotTower(far, BLUE, 1352, 226, 9);
dotTower(far, INK, 1432, 262, 8, { crown: 1 });
dotTower(far, BLUE, 1512, 196, 11);
const water = {};
lagoon(water);
const back =
  flush(sky) +
  `<circle cx="800" cy="336" r="206" fill="${SUN}"/>` +
  flush(far) +
  inkTower(176, 146, 74, { mast: 64 }) +
  inkTower(700, 262, 62) +
  inkTower(766, 206, 70, { stripes: true }) +
  inkTower(840, 204, 78, { mast: 46 }) +
  inkTower(1262, 138, 80, { mast: 50 }) +
  theatre(404, 300) +
  `<path fill="${PAPER}" d="M0 468h${W}v92H0z"/>` +
  flush(water) +
  `<path stroke="${INK}" stroke-width="2.4" d="M0 468h${W}"/>` +
  bridge() +
  canoe(690, 510) +
  canoe(1180, 496, 0.72) +
  `<path stroke="${INK}" stroke-width="2.4" d="${bird(668, 226, 1)}${bird(708, 244, 0.7)}${bird(1096, 158, 0.9)}${bird(1064, 180, 0.6)}"/>` +
  `<path stroke="${BLUE}" stroke-width="2" d="${spark(52, 74)}${spark(278, 122)}${spark(1420, 96)}${spark(1548, 58, 7)}"/>`;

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
  `<path fill="${PAPER}" d="M-10 ${SOLID - 4}H${W + 10}V${HILL_H + 4}H-10z"/>` + // hides the city behind the dots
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
save("skyline", svg(back));
save("hill", svg(hill).replace(`0 0 ${W} ${H}`, `0 0 ${W} ${HILL_H}`));
