/**
 * The roads in the hero, shared by the drawing, the parked positions and the driving.
 * Two layouts: "wide" for landscape screens and "tall" for portrait ones, each in its own drawing units.
 */
export type Layout = "wide" | "tall";
type Point = [number, number];
type Stop = { name: string; at: Point };
export type Route = { from: Stop; to: Stop; curve: [Point, Point, Point][]; behind?: boolean };

export const stage = { wide: { width: 1344, height: 552 }, tall: { width: 390, height: 300 } };

// "behind" routes pass between the solid word and its echoes.
export const routes: Record<Layout, Route[]> = {
  wide: [
    {
      from: { name: "Lagos", at: [84, 446] },
      to: { name: "Kano", at: [1238, 176] },
      curve: [[[290, 250], [560, 84], [860, 92]], [[1050, 97], [1160, 120], [1238, 176]]],
      behind: true,
    },
    {
      from: { name: "Ibadan", at: [112, 92] },
      to: { name: "Enugu", at: [1232, 396] },
      curve: [[[300, 190], [440, 500], [770, 520]], [[1000, 534], [1150, 480], [1232, 396]]],
    },
  ],
  tall: [
    {
      from: { name: "Lagos", at: [30, 250] },
      to: { name: "Kano", at: [358, 112] },
      curve: [[[90, 170], [150, 66], [250, 64]], [[305, 63], [335, 80], [358, 112]]],
      behind: true,
    },
    {
      from: { name: "Ibadan", at: [34, 62] },
      to: { name: "Enugu", at: [356, 216] },
      curve: [[[100, 110], [130, 264], [226, 274]], [[290, 281], [330, 258], [356, 216]]],
    },
  ],
};

/** Each vehicle: sprite in public/vehicles, which road, where on it at the start (0 to 1), width as a share of the word size. */
export const vehicles = [
  { name: "lorry", route: 0, start: 0.3, size: 1.02 },
  { name: "danfo", route: 0, start: 0.66, size: 0.74 },
  { name: "bicycle", route: 0, start: 0.95, size: 0.72 },
  { name: "truck", route: 1, start: 0.43, size: 0.8 },
  { name: "car", route: 1, start: 0.78, size: 0.7 },
  { name: "bicycle", route: 1, start: 0.1, size: 0.72 },
];

export const roadPath = (r: Route) => `M${r.from.at}` + r.curve.map((c) => `C${c.join(" ")}`).join("");

/** Samples a road by distance, so vehicles keep an even speed through the bends. */
function measure(r: Route) {
  const points: { x: number; y: number; d: number }[] = [];
  let start = r.from.at;
  let d = 0;
  for (const [a, b, end] of r.curve) {
    for (let i = points.length ? 1 : 0; i <= 60; i++) {
      const t = i / 60;
      const u = 1 - t;
      const mix = (k: 0 | 1) => u ** 3 * start[k] + 3 * u * u * t * a[k] + 3 * u * t * t * b[k] + t ** 3 * end[k];
      const [x, y] = [mix(0), mix(1)];
      const last = points[points.length - 1];
      if (last) d += Math.hypot(x - last.x, y - last.y);
      points.push({ x, y, d });
    }
    start = end;
  }
  return (share: number) => {
    const goal = share * d;
    let i = 1;
    while (i < points.length - 1 && points[i].d < goal) i++;
    const a = points[i - 1];
    const b = points[i];
    const f = (goal - a.d) / (b.d - a.d);
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
  };
}
const roads = { wide: routes.wide.map(measure), tall: routes.tall.map(measure) };

// The sprites hold 13 headings, from -48 to 48 degrees in steps of 8. See scripts/objects/render.mjs.
const HEADINGS = 13;
const TURN = 8;

/** Where a vehicle is and how it is turned, `share` of the way along its road. */
export function place(layout: Layout, route: number, share: number) {
  const road = roads[layout][route];
  const at = road(share);
  const a = road(Math.max(0, share - 0.02));
  const b = road(Math.min(1, share + 0.02));
  const heading = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  const frame = Math.min(HEADINGS - 1, Math.max(0, Math.round(heading / TURN) + (HEADINGS - 1) / 2));
  return {
    x: (at.x / stage[layout].width) * 100,
    y: (at.y / stage[layout].height) * 100,
    frame: (frame / (HEADINGS - 1)) * 100,
    // The sprite gives the big turns; this small tilt smooths the steps between them.
    tilt: Math.max(-12, Math.min(12, heading - (frame * TURN - 48))),
    // Vehicles grow as they leave one city and shrink into the next.
    scale: Math.min(1, share / 0.07, (1 - share) / 0.07),
  };
}
