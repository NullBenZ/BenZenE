import { skills } from "../skills";
import { randomSequence } from "../story/world";

// Drawn with a 20-unit cap height. The baseline is at y=20.
const writing: Record<string, [number, string]> = {
  A: [16, "M0 20L9 0L14 20M4 13L13 12"],
  C: [16, "M15 4C11 -6 -2 5 1 16Q4 25 15 16"],
  G: [17, "M16 3C8 -4 0 6 1 15Q4 26 15 16L16 11L10 12"],
  H: [17, "M3 0L0 20M16 0L13 20M1 11L15 9"],
  J: [14, "M4 1L16 0M12 1L10 15Q8 25 0 16"],
  L: [14, "M3 0Q1 9 1 20L13 19"],
  M: [21, "M0 20L4 0L10 15L19 0L18 20"],
  N: [17, "M1 20L3 0L13 20L16 0"],
  P: [15, "M3 1L1 20M1 2C20 -6 19 11 3 11"],
  R: [16, "M3 0L1 20M1 2C18 -5 18 11 3 11L15 20"],
  S: [15, "M15 3Q12 -2 5 2Q-3 8 8 11C24 15 6 25 0 18"],
  T: [16, "M0 1L17 0M9 1L6 20"],
  W: [22, "M0 1L3 20L11 4L14 20L22 0"],
  a: [12, "M10 10Q5 4 1 15Q0 26 10 14L11 8L10 19L12 20"],
  b: [12, "M4 0L1 20Q7 4 11 10Q14 19 2 20"],
  c: [11, "M10 10Q6 5 2 12Q-2 24 10 18"],
  d: [13, "M10 10Q4 4 1 15Q1 25 10 15L13 0L10 20"],
  e: [11, "M1 15Q14 12 9 8Q4 6 1 14Q0 23 11 18"],
  g: [12, "M10 10Q5 4 1 15Q0 25 10 14L11 8Q10 32 0 25"],
  h: [12, "M4 0L1 20Q13 -3 10 20"],
  i: [4, "M3 9L2 20M4 3L4 4"],
  k: [11, "M4 0L1 20M11 7L3 14L10 20"],
  l: [5, "M4 0Q-1 21 4 20"],
  m: [18, "M2 8L1 20Q10 -2 8 19Q18 -3 17 19"],
  n: [12, "M2 8L1 20Q14 -4 11 20"],
  o: [12, "M7 8C0 7 -2 22 6 20C12 19 14 7 6 8"],
  p: [12, "M3 8L0 26M2 15C13 -4 16 20 2 20"],
  r: [10, "M2 8L1 20Q4 7 10 9"],
  s: [10, "M10 9Q6 6 2 10Q0 12 6 14C15 18 3 23 0 18"],
  t: [8, "M6 2Q0 26 8 19M0 10L9 9"],
  u: [12, "M3 8Q-1 31 10 13L11 8L10 20"],
  v: [12, "M1 8L4 20L12 8"],
  w: [17, "M1 8L3 20L9 10L10 20L17 8"],
  x: [12, "M1 8L11 20M12 8L1 20"],
  y: [12, "M2 8Q0 29 11 9Q8 31 0 25"],
  "+": [13, "M1 13L13 13M7 7L7 19"],
  "&": [16, "M15 20Q0 6 7 1C16 -2 14 6 5 11C-8 20 10 26 16 11"],
};
const blue = "#283956",
  red = "#b34837",
  gold = "#dc9653";
function lettering(
  c: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  heading = false,
) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.strokeStyle = heading ? red : blue;
  c.lineWidth = heading ? 2.35 : 1.88;
  let i = 0;
  for (const letter of text) {
    const glyph = writing[letter];
    if (!glyph) {
      c.translate(9, 0);
      continue;
    }
    c.save();
    c.rotate(0.041 * Math.cos(++i * 8));
    c.translate(0, 0.48 * Math.sin(i * 4));
    c.stroke(new Path2D(glyph[1]));
    c.restore();
    c.translate(glyph[0] + 3.2, 0);
  }
  c.restore();
}
function sketch(c: CanvasRenderingContext2D, name: string) {
  const pen = (d: string, fill?: string, weight = 2.6, color = blue) => {
    const p = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    c.strokeStyle = color;
    c.lineWidth = weight;
    c.stroke(p);
  };
  switch (name) {
    case "Python":
      pen(
        "M8 44Q-1 42 3 25Q4 20 12 20H28M16 20V11Q16 4 28 4Q42 3 42 10V23Q42 31 32 31H23Q13 31 13 42H8Z",
        "#8ab5c7",
      );
      pen(
        "M47 20Q60 16 58 34Q58 42 50 42H33M44 42V50Q44 57 30 57Q17 57 17 50V42Q17 34 26 34H36Q47 34 47 20Z",
        "#f2cd78",
      );
      pen("M23 10l1 1M37 50l-1 1", undefined, 4);
      break;
    case "C++":
    case "C":
      pen(
        "M4 16L30 2L56 17L55 45L29 59L4 45Z",
        name === "C" ? "#dae3df" : "#abced9",
      );
      pen("M35 21Q26 11 17 23Q10 36 22 43Q30 47 36 40", undefined, 4.5);
      if (name === "C++") pen("M30 30h9M34 26v9M43 30h8M47 26v9", undefined, 2);
      else pen("M9 43l6 3M10 39l5 3M13 18l6 -4", undefined, 1.4);
      break;
    case "Linux":
      pen(
        "M5 47C9 31 15 36 17 15C18 -2 41 -2 43 15Q43 25 55 39Q62 50 49 50Q34 60 12 47Z",
        blue,
      );
      pen("M18 26C-2 64 65 61 41 23Q35 12 18 26Z", "#fff9dd");
      pen("M18 18Q21 6 26 18M30 18Q35 4 38 18", undefined, 3, "#fff8de");
      pen(
        "M19 21L28 17L36 21L28 27Z M3 52L12 43L22 54L19 58Z M39 55L47 44L58 52L43 58Z",
        gold,
        1.8,
      );
      break;
    case "Git":
      pen("M15 9L15 53M15 42C16 29 45 39 45 20M16 42L15 46", undefined, 4);
      for (const [x, y] of [
        [15, 8],
        [15, 25],
        [15, 51],
        [45, 15],
      ]) {
        c.save();
        c.translate(x, y);
        pen(
          "M-6 0C-6 -8 7 -8 6 1Q5 7 0 6Q-6 6 -6 0",
          x > 20 ? gold : "#ef9472",
        );
        c.restore();
      }
      break;
    case "Networking":
      pen("M29 21L29 33L11 34L11 42M30 33H48V42M23 25H36M30 20V25");
      pen("M14 3L46 4V20L13 19Z M2 42H23V55H2Z M38 43L58 42V56H38Z", "#a2ccce");
      pen("M19 8l4 4l-4 3M26 15h8M0 58H25M36 59H60", undefined, 2);
      break;
    case "HTML":
      pen("M4 5L56 6L50 50L29 58L10 50Z", "#f1a485");
      pen("M21 21L12 30L22 37M38 20L47 29L39 36M33 15L26 43", undefined, 3.5);
      break;
    case "CSS":
      pen("M2 31L29 17L58 29L31 44Z", "#8bb3cc");
      pen("M3 40L30 54L57 39 M3 21L29 7L57 19L30 33Z", "#c7dde5");
      pen("M23 18l12 -4 M27 21l8 -3", undefined, 1.7);
      break;
    case "JavaScript":
      pen("M6 5L55 4L54 54L5 56Z", "#f1d374");
      lettering(c, "JS", 15, 21, 1.1);
      pen("M10 16L17 9M11 21L20 11", undefined, 1.3);
      break;
    case "Rust":
      pen(
        "M7 24L3 17L4 8L10 14L16 8Q21 22 14 24L20 30H41L47 24Q39 19 44 7L50 14L56 9Q61 20 53 24L47 38H13Z",
        "#da805d",
      );
      pen("M11 35Q30 14 50 35L46 46Q32 55 13 46Z", "#ea9864");
      pen(
        "M12 36L3 41L1 48M12 42L6 49L7 55M17 47L12 56 M48 36L58 41V47M47 43L54 50V55M42 48L47 56M26 41Q30 45 35 40",
      );
      pen("M23 34V36M38 34V36", undefined, 5);
      break;
    case "Cat":
      pen("M9 29L6 3L23 16L36 15L51 3L49 28Q60 50 31 52Q3 51 9 29Z", blue);
      pen("M29 22L16 43Q29 52 43 43Z", "#fff6db", 1);
      pen("M13 29q5 5 9 0M35 29q5 6 10 0", undefined, 2.3, "#fef5db");
      pen(
        "M27 37h5l-3 3Z M1 35L18 39M3 44L19 42M43 39L58 34M42 42L57 44",
        undefined,
        1.5,
      );
  }
}

const left = ["Python", "C", "C++", "JavaScript"];
export const lists = [
  left.filter((n) => skills.main.some((s) => s?.name === n)),
  skills.main
    .flatMap((s) => (s && !left.includes(s.name) ? [s.name] : []))
    .sort(
      (a, b) =>
        ["HTML", "CSS", "Git", "Linux", "Networking"].indexOf(a) -
        ["HTML", "CSS", "Git", "Linux", "Networking"].indexOf(b),
    ),
];
export const learning = skills.crafting.flatMap((s) => (s ? [s.name] : []));
export const rows = [
  [...lists[0], ...learning].map((name, i) => ({
    name,
    y: i < lists[0].length ? 164 + i * 103 : 696,
  })),
  lists[1].map((name, i) => ({ name, y: 164 + i * 100 + (i > 1 ? 141 : 0) })),
];
export function drawLeaf(c: CanvasRenderingContext2D, side: number) {
  const rand = randomSequence(180 + side);
  c.save();
  c.scale(2, 2);
  c.lineCap = "round";
  c.lineJoin = "round";
  c.fillStyle = "#fff3d7";
  c.fillRect(0, 0, 600, 810);
  for (let i = 0; i < 11000; i++) {
    c.fillStyle = i % 2 ? "#8364440d" : "#fffef6a1";
    c.fillRect(rand() * 600, rand() * 810, rand() * 5, 0.9);
  }
  c.fillStyle = "#6992a82e";
  for (let y = 96; y < 810; y += 33) c.fillRect(0, y, 600, 1.2);
  for (let i = 0; i < 3; i++) {
    c.fillStyle = "#c0654c44";
    c.fillRect(side ? 555 + i * 4 : 39 + i * 4, 0, 1, 810);
  }
  const shade = c.createLinearGradient(side ? 0 : 600, 0, side ? 68 : 532, 0);
  shade.addColorStop(0, "#6a392053");
  shade.addColorStop(0.35, "#a78a6326");
  shade.addColorStop(1, "#fffdda00");
  c.fillStyle = shade;
  c.fillRect(0, 0, 600, 810);
  function heading(name: string, y: number, end: number) {
    lettering(c, name, 84, y, 2.25, true);
    c.strokeStyle = red;
    c.lineWidth = 2.7;
    c.stroke(new Path2D(`M78 ${y + 62}q106 -8 ${end} -5l-49 5`));
  }
  if (side) {
    heading("Web", 58, 158);
    heading("Tools & Systems", 397, 453);
  } else {
    heading("Languages", 56, 322);
    heading("Learning", 585, 273);
  }
  for (const { name, y } of rows[side]) {
    c.save();
    c.translate(87 + rand() * 7, y - 8);
    c.rotate(rand() * 0.13 - 0.065);
    c.scale(1.19, 1.19);
    sketch(c, name);
    c.restore();
    lettering(c, name, 197, y + 2, 2.24);
  }
  if (!side) {
    c.save();
    c.translate(473, 597);
    c.rotate(0.12);
    c.scale(1.29, 1.29);
    sketch(c, "Cat");
    c.restore();
    c.strokeStyle = "#43536caa";
    c.lineWidth = 2.8;
    c.stroke(new Path2D("M503 682Q482 735 399 716L414 708M400 716l11 12"));
  } else {
    c.fillStyle = "#e0ceb2";
    c.fill(new Path2D("M600 810H551L600 759Z"));
    c.fillStyle = "#fff9e8";
    c.fill(new Path2D("M552 808L550 763L600 761Z"));
    c.strokeStyle = "#b4957e";
    c.lineWidth = 1.6;
    c.stroke(new Path2D("M550 808L550 763L600 761"));
  }
  c.restore();
}
