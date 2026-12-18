import { phase } from "../story/portrait";
export const settings = {
  desktopDpr: 1.5,
  phoneDpr: 1.15,
  ink: 1,
  dots: 4,
  breath: 0.009,
  catCooldown: 1.4,
  paw: 0.32,
  bubbles: 11,
  pop: 1800,
  ambientFps: 30,
  day: 1,
  night: 0.57,
};
export const sections = ["hero", "about", "skills", "projects", "contact"];
export const stops = [0, 1.65, 3.65, 5.45, 7.45];
export const rests = [0, 0.52, 0.55, 0.6, 0];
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
      phone ? [-0.67, 1.12, 0] : [1.55, 2.38, 0],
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
      [-1.69, 2.28, 5.85],
      phone ? [2.27, 1.04, 1.8] : [0.89, 2.09, 1.2],
      phone ? 69 : 54,
    ],
    ["BEDSIDE", 1.48, [0.04, 2.48, 4.12], [2.3, 1.55, 2.81], 56],
  ];
  return [
    hero,
    ...(night ? dark : day),
    ["DESK_APPROACH", 1.75, [1.56, 2.28, 3.46], [2.48, 1, 3.58], 58],
    [
      "NOTEBOOK",
      2,
      [2.43, phone ? 3.04 : 2.12, 3.63],
      [2.49, 1, 3.63],
      phone ? 69 : 48,
    ],
    ["KEYS", 2.47, [1.69, 1.73, 2.97], [2.66, 1.05, 2.56], 58],
    ["DISPLAY", 2.73, [1.61, 1.72, 2.14], [3.14, 1.57, 2.05], 54],
    [
      "MONITOR",
      3,
      [phone ? 0.27 : 1.87, 1.64, 2.05],
      [3.15, 1.64, 2.05],
      phone ? 68 : 47,
    ],
    ["NOTICEBOARD", 3.19, [1.48, 1.96, 2.25], [3.44, 2.18, 1.56], 57],
    ["WINDOW_RETURN", 3.52, [0.12, 2.45, 3.21], [0.24, 2.16, 0], 57],
    ...(night
      ? []
      : [["THRESHOLD", 3.8, [0.04, 2.41, 0], [0.82, 1.98, -3.4], 61] as View]),
    [
      "GARDEN",
      4,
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
  return i === 4 ? 4 : i + phase(v, stops[i] + rests[i], stops[i + 1]);
}
export function view(list: View[], p: number) {
  const i = Math.max(
    0,
    list.findLastIndex((a) => a[1] <= p),
  );
  const b = list[i],
    c = list[i + 1] || b,
    t = (p - b[1]) / (c[1] - b[1] || 1);
  function interpolate(k: 2 | 3) {
    return b[k].map((v, j) => {
      const end = c[k][j],
        u = (end - (list[i - 1] || b)[k][j]) * 0.45,
        w = ((list[i + 2] || c)[k][j] - v) * 0.45;
      return (
        v +
        (end - v) * t * t * (3 - 2 * t) +
        t * (1 - t) * (u * (1 - t) - w * t)
      );
    }) as Point;
  }
  return {
    eye: interpolate(2),
    target: interpolate(3),
    fov: b[4] + (c[4] - b[4]) * phase(t, 0, 1),
  };
}
