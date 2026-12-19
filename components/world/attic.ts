import { notebook } from "./notebook";
import * as T from "three";
import type { Studio } from "./studio";
import { portrait, phase } from "../story/portrait";
import { randomSequence } from "../story/world";

export function attic(s: Studio, redraw: () => void) {
  const { scene, box, solid, rod, line, sheet, canvas, ink } = s;
  const rand = randomSequence(988),
    oak = 0xaf7957,
    walnut = 0x6e4036,
    trim = 0x465368,
    blue = 0x4f7c8b,
    paper = 0xffe8bc,
    red = 0xe7543c;
  const wall = new T.Shape();
  wall.moveTo(-4, 0);
  wall.lineTo(4, 0);
  wall.lineTo(4, 4.43);
  wall.lineTo(0, 6.1);
  wall.lineTo(-4, 4.43);
  wall.closePath();
  const hole = new T.Path();
  hole.absarc(0, 2.55, 2.17, 0, Math.PI * 2, true);
  wall.holes.push(hole);
  solid(
    new T.ExtrudeGeometry(wall, {
      depth: 0.16,
      bevelEnabled: false,
      curveSegments: 56,
    }),
    paper,
    [0, 0, -0.08],
  );
  for (const z of [-0.13, 0.13]) {
    for (const [r, a, c] of [
      [2.28, 0.185, ink],
      [2.28, 0.158, trim],
      [2.39, 0.033, 0xa3aaa4],
      [2.15, 0.03, 0xe4b085],
    ]) {
      solid(
        new T.TorusGeometry(r, a, a < 0.04 ? 4 : 7, 92),
        c,
        [0, 2.55, z + Math.sign(z) * (a < 0.04 ? 0.123 : 0)],
        undefined,
        false,
      );
    }
    for (let i = 0; i < 36; i++) {
      const t = (i * Math.PI) / 18,
        x = Math.sin(t) * 2.28,
        y = 2.55 + Math.cos(t) * 2.28;
      rod([x, y, z], [x, y, z * 2.41], 0.052, ink);
      rod([x, y, z * 2.41], [x, y, z * 2.45], 0.038, 0xc7b499);
    }
  }
  box([0, 1.195, 0], [4.42, 0.15, 1.19], oak);
  for (let i = 0; i < 11; i++)
    line([
      [-2, 1.277, i * 0.1 - 0.5],
      [2, 1.277, i * 0.1 - 0.49],
    ]);
  for (let i = -1; i <= 1; i += 2) {
    solid(new T.BoxGeometry(0.12, 4.4, 7.2, 1, 8, 12), 0x95a6a4, [
      i * 3.98,
      2.2,
      3.6,
    ]);
    box([i * 2, 5.29, 3.36], [4.8, 0.24, 8.18], 0xac5034, [0, 0, -i * 0.394]);
    for (let j = 0; j < 14; j++) {
      box(
        [i * (j * 0.3 + 0.14), 6.27 - j * 0.125, 3.39],
        [0.36, 0.105, 8.25],
        j % 3 ? 0xd56742 : 0xbf513d,
        [0, 0, -i * 0.31],
      );
    }
    for (let j = 0; j < 5; j++)
      box([i * 2, 5.12, j * 1.8], [4.25, 0.25, 0.2], walnut, [
        0,
        0,
        -i * 0.394,
      ]);
    box([i * 3.87, 2.2, 0.21], [0.24, 4.4, 0.26], walnut);
  }
  box([0, 3.1, 7.23], [8, 6.2, 0.2], 0xbb9272);
  for (let i = 0; i < 24; i++)
    box([0, -0.05, i * 0.31], [8, 0.1, 0.308], i % 2 ? oak : 0xc48557);
  // Small framed mountain print and hanging sketch sheets on the rear wall.
  box([-0.15, 2.17, 7.09], [2.04, 1.34, 0.06], walnut);
  box([-0.15, 2.17, 7.05], [1.97, 1.27, 0.03], paper);
  const print = canvas(400, 240);
  print.fillStyle = "#95cbd6";
  print.fillRect(0, 0, 400, 240);
  print.fillStyle = "#ff7151";
  print.beginPath();
  print.arc(273, 80, 46, 0, 7);
  print.fill();
  for (let i = 0; i < 3; i++) {
    print.fillStyle = ["#648da0", "#345974", "#1b3545"][i];
    print.beginPath();
    print.moveTo(0, 240);
    for (let j = 0; j < 410; j += 10)
      print.lineTo(
        j,
        128 + 39 * i + 33 * Math.sin(j * 0.019 + i * 4) + rand() * 12,
      );
    print.lineTo(400, 240);
    print.fill();
  }
  sheet(
    1.88,
    1.14,
    [-0.15, 2.17, 7.02],
    [0, Math.PI, 0],
    new T.CanvasTexture(print.canvas),
  );
  box([0, 0.38, -2.56], [10, 0.16, 5], 0xb37759);
  for (let i = 0; i < 18; i++)
    line([
      [-5, 0.465, -i * 0.3],
      [5, 0.465, -i * 0.3],
    ]);
  for (let i = -10; i <= 10; i++)
    rod([i * 0.5, 0.46, -5], [i * 0.5, 1.14, -5], 0.025, trim);
  box([0, 1.14, -5], [10, 0.06, 0.06], trim);
  // Raised planters and a few individual pots. Curved stems have a lighter
  // sun-facing blade, ink veins and narrow shadows across the boards.
  function plant(x: number, y: number, z: number, a: number, pot = true) {
    if (pot) {
      rod([x, y, z], [x, y + 0.35 * a, z], 0.164 * a, 0x974c36, 0.214 * a);
      rod([x, y + 0.31 * a, z], [x, y + 0.37 * a, z], 0.23 * a, 0xd58158);
      rod([x, y + 0.37 * a, z], [x, y + 0.378 * a, z], 0.193 * a, walnut);
    }
    const base = y + (pot ? 0.37 * a : 0);
    for (let i = 0; i < 16; i++) {
      const angle = i * 2.4 + rand() * 0.31,
        height = (0.26 + rand() * 0.48) * a,
        r = (0.12 + rand() * 0.27) * a;
      const shape = new T.Shape();
      shape.moveTo(0, 0);
      shape.quadraticCurveTo(-0.13 * a, height * 0.68, -r, height);
      shape.quadraticCurveTo(0.036 * a, height * 0.86, 0, 0);
      solid(
        new T.ShapeGeometry(shape, 4),
        [0x36675d, 0x889b59, 0x66864e, 0x3b7965, 0x9fa65d][i % 5],
        [x, base, z],
        [0, angle, 0],
        false,
      );
      if (i % 3 === 0)
        line([
          [x, base, z],
          [
            x - r * 0.24 * Math.cos(angle),
            base + height * 0.62,
            z + r * 0.24 * Math.sin(angle),
          ],
          [
            x - r * 0.89 * Math.cos(angle),
            base + height * 0.96,
            z + r * 0.89 * Math.sin(angle),
          ],
        ]);
    }
  }
  for (const x of [-2.1, 2.91]) {
    box([x, 0.61, -4.33], [1.72, 0.29, 0.51], walnut);
    box([x, 0.75, -4.33], [1.81, 0.08, 0.56], oak);
    for (const j of [-0.56, -0.2, 0.24, 0.64])
      plant(x + j, 0.78, -4.31, 0.71 + rand() * 0.61, false);
  }
  plant(-0.91, 0.46, -3.94, 0.96);
  plant(-2.98, 0.46, -3.65, 1.51);
  plant(2.45, 0.46, -3.67, 0.8);
  plant(-1.63, 1.27, 0.24, 0.62);
  // The lower arc is panelled in. The sill casts a shadow across the slats.
  for (let j = 0; j < 6; j++)
    box([0, 0.49 + j * 0.115, 0], [2.95, 0.114, 0.5], j === 5 ? walnut : oak);
  const wear = canvas(768, 768);
  wear.scale(768 / 3.46, 768 / 1.55);
  function shade(x: number, z: number, w: number, h: number, alpha: number) {
    wear.save();
    wear.translate(z - 1.02, 3.565 - x);
    wear.scale(w, h);
    const g = wear.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, "#271828");
    g.addColorStop(0.66, "#37223888");
    g.addColorStop(1, "#36263300");
    wear.globalAlpha = alpha;
    wear.fillStyle = g;
    wear.fillRect(-1, -1, 2, 2);
    wear.restore();
  }
  shade(2.49, 3.6, 0.88, 0.55, 0.68);
  shade(2.46, 2, 0.82, 0.34, 0.68);
  shade(2.44, 2.78, 0.135, 0.2, 0.8);
  shade(3.11, 3.46, 0.2, 0.18, 0.86);
  shade(3.14, 4.12, 0.43, 0.37, 0.74);
  shade(3.1, 2, 0.75, 0.35, 0.69);
  wear.lineWidth = 0.009;
  wear.strokeStyle = "#66392390";
  wear.beginPath();
  wear.arc(2.68, 0.57, 0.119, 0.5, 5.93);
  wear.stroke();
  wear.beginPath();
  wear.arc(2.677, 0.57, 0.115, 1.5, 2.9);
  wear.stroke();
  sheet(
    3.46,
    1.55,
    [2.79, 0.995, 2.75],
    [-Math.PI / 2, 0, -Math.PI / 2],
    new T.CanvasTexture(wear.canvas),
    true,
  );
  const cable = new T.CatmullRomCurve3(
    [
      [2.57, 1.02, 2.78],
      [2.89, 1.005, 2.91],
      [3.1, 1.006, 2.67],
      [3.35, 1.008, 2.72],
      [3.5, 1.011, 2.14],
      [3.59, 0.85, 2.04],
    ].map((a) => new T.Vector3(...a)),
  );
  solid(
    new T.TubeGeometry(cable, 32, 0.008, 5, false),
    ink,
    [0, 0, 0],
    undefined,
    false,
  );
  box([-2.68, 0.39, 3.66], [2, 0.63, 3.52], walnut);
  box([-2.68, 0.76, 3.66], [2, 0.29, 3.52], paper);
  box([-2.68, 0.86, 4.18], [2.08, 0.26, 2.51], blue);
  for (let i = 0; i < 8; i++)
    box([-2.68, 1, 3.2 + i * 0.26], [2, 0.012, 0.037], 0xafcacf);
  box([-2.68, 1, 2.45], [1.46, 0.2, 0.67], 0xfff5df);
  for (let j = 0; j < 4; j++) {
    box([-3.48, 0.13 + j * 0.56, 1.12], [0.78, 0.08, 1.8], walnut);
    for (let i = 0; i < 13; i++) {
      const h = 0.29 + rand() * 0.22;
      box(
        [-3.4, 0.17 + j * 0.56 + h / 2, 0.37 + i * 0.12],
        [0.42, h, 0.11],
        [red, paper, blue, trim][i % 4],
      );
    }
  }
  box([3.86, 2.43, 1.57], [0.11, 1.4, 2.07], walnut);
  box([3.79, 2.43, 1.57], [0.04, 1.3, 1.97], 0xbd8359);
  for (let i = 0; i < 5; i++) {
    const z = 0.94 + i * 0.3,
      y = 2.74 - rand() * 0.38;
    box([3.747, y, z], [0.017, 0.49, 0.35], paper, [0.2 * Math.cos(i), 0, 0]);
    if (i % 2)
      box(
        [3.726, y + 0.24, z],
        [0.008, 0.07, 0.21],
        0xe1bf8a,
        [0.21, 0, 0],
        false,
      );
    rod([3.74, y + 0.17, z], [3.71, y + 0.17, z], 0.027, red);
    for (let k = 0; k < 4; k++)
      line([
        [3.732, y - 0.09 + k * 0.05, z - 0.1],
        [3.732, y - 0.09 + k * 0.05, z + 0.07],
      ]);
  }
  // Faded pencil hatching in the shadow of the frame.
  for (let i = 0; i < 22; i++) {
    const z = 0.7 + i * 0.081;
    line([
      [3.763, 3.068, z],
      [3.763, 3.018 - rand() * 0.033, z + 0.043],
    ]);
  }
  // A single desk, facing the right wall. Looking along +X puts +Z on the right.
  solid(
    new T.BoxGeometry(1.55, 0.14, 3.46, 9, 1, 20),
    oak,
    [2.79, 0.923, 2.75],
  );
  for (let i = 0; i < 38; i++) {
    const x = 2.03 + rand() * 1.5,
      z = 1.04 + rand() * 3;
    line([
      [x, 0.994, z],
      [x + 0.005, 0.994, z + rand() * 0.4],
    ]);
  }
  for (const x of [2.13, 3.41])
    for (const z of [1.2, 4.34])
      box([x, 0.47, z], [0.115, 0.94, 0.115], walnut);
  box([1.38, 0.603, 2.94], [0.86, 0.21, 0.85], trim);
  box([0.97, 0.76, 2.94], [0.12, 0.51, 0.77], trim, [0, 0, 0.13]);
  box([1.16, 0.94, 2.63], [0.42, 0.065, 0.16], trim);
  box([1.17, 0.823, 2.63], [0.078, 0.21, 0.088], ink);
  rod([1.36, 0, 2.94], [1.36, 0.52, 2.94], 0.09, ink);
  box([3.17, 1.64, 2.05], [0.115, 1.025, 1.89], ink);
  box([3.19, 1.16, 2.05], [0.09, 0.3, 0.17], trim);
  box([3.12, 1.02, 2.05], [0.39, 0.05, 0.64], ink);
  box([2.47, 1.028, 1.99], [0.398, 0.06, 1.04], ink);
  for (let i = 0; i < 15; i++)
    for (let j = 0; j < 5; j++)
      box(
        [2.33 + j * 0.07, 1.077, 1.53 + i * 0.066],
        [0.063, 0.041, 0.059],
        i === 0 ? red : j === 4 ? blue : paper,
      );
  solid(
    new T.SphereGeometry(1, 16, 12).scale(0.13, 0.063, 0.082),
    trim,
    [2.46, 1.014, 2.78],
  );
  box([2.48, 1.072, 2.78], [0.055, 0.02, 0.017], ink);
  rod([3.14, 1, 3.46], [3.14, 1.26, 3.46], 0.118, paper);
  solid(
    new T.TorusGeometry(0.077, 0.021, 8, 24),
    paper,
    [3.14, 1.14, 3.58],
    [0, Math.PI / 2, 0],
    false,
  );
  rod([3.14, 1.26, 3.46], [3.14, 1.262, 3.46], 0.097, walnut);
  for (let i = 0; i < 3; i++)
    box(
      [
        3.18 + 0.03 * Math.sin(i * 3.8),
        1.04 + i * 0.085,
        4.12 + 0.04 * Math.sin(i * 2),
      ],
      [0.49, 0.08, 0.41],
      [blue, red, paper][i],
      [0, 0.14 * i, 0],
    );
  rod([3.25, 1, 3.13], [3.25, 1.04, 3.13], 0.15, ink);
  rod([3.25, 1, 3.13], [3.42, 1.83, 3.13], 0.03, ink);
  rod([3.42, 1.83, 3.13], [3.19, 1.98, 3.06], 0.03, ink);
  rod([3.19, 1.98, 3.06], [3.07, 1.72, 3.02], 0.075, red, 0.22);
  const bulb = new T.Mesh(
    new T.SphereGeometry(0.109),
    new T.MeshBasicMaterial({ color: 0xffed95 }),
  );
  bulb.position.set(3.07, 1.735, 3.02);
  scene.add(bulb);
  box([-0.56, 1.285, 0.17], [0.44, 0.022, 0.29], paper, [0, 0.16, 0]);
  line([
    [-0.77, 1.3, 0.07],
    [-0.54, 1.3, 0.23],
    [-0.36, 1.3, 0.02],
  ]);
  const turnPage = notebook(s);
  rod([2.21, 1.016, 4.32], [2.76, 1.016, 4.25], 0.019, 0xffb548);
  rod([2.76, 1.016, 4.25], [2.81, 1.016, 4.244], 0.019, walnut, 0.001);
  const face: [number, number, number] = [0, -Math.PI / 2, 0];
  const image = new Image();
  const display = canvas(1512, 785),
    tex = new T.CanvasTexture(display.canvas);
  const screen = sheet(1.79, 0.93, [3.109, 1.64, 2.05], face, tex);
  let ascii: HTMLCanvasElement | undefined,
    last = -1;
  image.onload = () => {
    ascii = portrait(image, display.canvas, 460, true).still;
    last = -1;
    redraw();
  };
  image.src = "/art/eidolon-cli.png";
  return (night: boolean, p: number) => {
    s.night.value = Number(night);
    turnPage(p);
    screen.material.color.setScalar(1 - 0.992 * phase(p, 2.85, 2.982));
    const blend = Math.round(phase(p, 2.61, 2.95) * 30) / 30;
    if (ascii && blend !== last) {
      last = blend;
      display.fillStyle = "#131926";
      display.fillRect(0, 0, 1512, 785);
      display.drawImage(ascii, 0, 0, 1512, 785);
      display.globalCompositeOperation = "lighter";
      display.drawImage(ascii, 0, 0, 1512, 785);
      display.globalCompositeOperation = "source-over";
      display.globalAlpha = blend;
      display.drawImage(image, 0, 0, 1512, 785);
      display.globalAlpha = 1;
      tex.needsUpdate = true;
    }
  };
}
