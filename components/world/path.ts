// Sampling is capped in engine.resize. Text stays at native resolution.
export const printSettings = {
  density: 1,
  dither: 0.46,
  width: 1,
  grain: 0.012,
  contrast: 1.09,
  levels: 44,
};
import { phase } from "../story/portrait";
export const settings = {
  ink: 0.84,
  dots: 4,

  bubbles: 4,
  pop: 1800,
  ambientFps: 30,
  day: 1,
  night: 0.61,
};
export const sections = [
  "hero",
  "about",
  "skills",
  "noticeboard",
  "projects",
  "contact",
];
export const stops = [0, 1.65, 3.65, 7.75, 10.05, 12.45];
export const rests = [0, 0.9, 2.85, 1.15, 1.25, 0];
export type Point = [number, number, number];
type View = [string, number, Point, Point, number];
export function path(night: boolean, phone: boolean): View[] {
  const hero: View = [
    night ? "HERO_NIGHT" : "HERO_DAY",
    0,
    [phone ? 0.67 : 0, 2.44, phone ? 3.25 : 2.82],
    [phone ? 0.67 : 0, 2.5, -4],
    phone ? 68 : 53,
  ];
  const day: View[] = [
    ["WINDOW_PASS", 0.33, [0, 2.52, 0], [0, 2.45, -4], 58],
    ["ROOFTOP_EXTERIOR", 0.52, [0.34, 2.75, -2.65], [2.7, 2.4, -5.3], 63],
    ["TURN", 0.69, [1.8, 2.93, -4.48], [5.5, 2.55, -3.75], 61],
    ["EAVES", 0.84, [2.34, 2.7, -5.6], [3, 2.3, -1], 57],
    [
      "ABOUT_DAY",
      1,
      [1.54, 2.51, -5.45],
      phone ? [0.02, 1.12, 0] : [1.55, 2.38, 0],
      phone ? 68 : 48,
    ],
    ["RETURN_PASS", 1.39, [0.14, 2.46, -0.85], [0.42, 2.33, 2], 61],
    ["INSIDE", 1.54, [0.26, 2.38, 1.1], [1.68, 1.65, 3.26], 64],
  ];
  const dark: View[] = [
    ["WINDOW_REVEAL", 0.48, [0.15, 2.42, 4.1], [0.56, 2.25, 0], 59],
    [
      "ABOUT_NIGHT",
      1,
      [-1.73, 2.33, 5.94],
      phone ? [2.66, 0.83, 2.38] : [1.35, 2.05, 1.46],
      phone ? 60 : 51,
    ],
    ["BEDSIDE", 1.48, [0.05, 2.71, 4.57], [2.22, 1.39, 3.32], 56],
  ];
  return [
    hero,
    ...(night ? dark : day),
    ["DESK_APPROACH", 1.75, [1.59, 2.53, 3.84], [2.48, 1.04, 3.63], 58],
    ["NOTEBOOK", 2, [2.49998, 2.16, 3.63], [2.5, 1.053, 3.63], 48],
    ["RISE", 2.35, [1.75, 2.27, 3.14], [3.18, 1.82, 2.62], 59],
    ["BOARD_APPROACH", 2.69, [1.65, 2.66, 2.35], [3.78, 2.89, 1.84], 55],
    [
      "NOTICEBOARD",
      3,
      [phone ? 2.05 : 2.17, 3, 1.65],
      [3.78, 3, 1.65],
      phone ? 64 : 48,
    ],
    ["DISPLAY", 3.57, [1.65, 2.25, 1.85], [3.14, 2.14, 2.05], 54],
    [
      "MONITOR",
      4,
      [phone ? 2.43 : 1.87, 1.64, 2.05],
      [3.15, 1.64, 2.05],
      phone ? 66 : 47,
    ],
    ["WINDOW_RETURN", 4.63, [0.12, 2.5, 2.72], [0.24, 2.16, 0], 57],
    ...(night
      ? []
      : [["THRESHOLD", 4.84, [0.04, 2.41, 0], [0.82, 1.98, -3.4], 61] as View]),
    [
      "GARDEN",
      5,
      night
        ? [phone ? 0.74 : 0.1, 2.13, 2.73]
        : [phone ? 0.99 : 0.21, 1.96, -0.67],
      night ? [phone ? 0.74 : -0.27, 2.3, 0] : [phone ? 0.99 : 0.4, 1.57, -4],
      phone ? 69 : 52,
    ],
  ];
}
export function progress(v: number) {
  let i = stops.findLastIndex((s) => s <= v);
  i = Math.max(i, 0);
  return i === 5 ? 5 : i + phase(v, stops[i] + rests[i], stops[i + 1]);
}
// Time-weighted monotone Hermite tangents keep the lens between anchors.
// Unwrap azimuth first. Interpolating aim points can flip near a vertical view.
export function rail(list: View[]) {
  let yaw = 0;
  const keys = list.map(([, p, eye, target, fov]) => {
    const [x, y, z] = target.map((v, i) => v - eye[i]);
    const angle = Math.atan2(x, -z);
    yaw += Math.atan2(Math.sin(angle - yaw), Math.cos(angle - yaw));
    return {
      p,
      data: [
        ...eye,
        yaw,
        Math.atan2(y, Math.hypot(x, z)),
        Math.hypot(x, y, z),
        fov,
      ],
    };
  });
  const slopes = keys.map(({ p, data }, i) =>
    data.map((v, k) => {
      if (Number.isInteger(p)) return 0;
      const a = keys[i - 1],
        b = keys[i + 1];
      const l = (v - a.data[k]) / (p - a.p),
        r = (b.data[k] - v) / (b.p - p);
      return l * r > 0 ? (2 * l * r) / (l + r) : 0;
    }),
  );
  return (p: number) => {
    const i = Math.min(
      keys.length - 2,
      Math.max(
        0,
        keys.findLastIndex((a) => a.p <= p),
      ),
    );
    const a = keys[i],
      b = keys[i + 1],
      dt = b.p - a.p,
      t = (p - a.p) / dt;
    const [x, y, z, az, el, r, fov] = a.data.map(
      (v, k) =>
        v +
        (b.data[k] - v) * t * t * (3 - 2 * t) +
        dt * t * (1 - t) * (slopes[i][k] * (1 - t) - slopes[i + 1][k] * t),
    );
    const h = Math.cos(el) * r;
    return {
      eye: [x, y, z] as Point,
      target: [
        x + Math.sin(az) * h,
        y + Math.sin(el) * r,
        z - Math.cos(az) * h,
      ] as Point,
      fov,
    };
  };
}
