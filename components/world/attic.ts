import * as T from "three";
import type { Studio } from "./studio";
import { portrait, phase } from "../story/portrait";
import { randomSequence } from "../story/world";
import { settings } from "./path";
export function attic(s: Studio) {
  const { scene, box, solid, rod, line, sheet, canvas, ink } = s;
  const rand = randomSequence(988),
    oak = 0xb4704d,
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
        new T.TorusGeometry(r, a, 10, 120),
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
      [-2, 1.272, i * 0.1 - 0.5],
      [2, 1.272, i * 0.1 - 0.49],
    ]);
  for (let i = -1; i <= 1; i += 2) {
    box([i * 3.98, 2.2, 3.6], [0.12, 4.4, 7.2], 0x95a6a4);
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
  box([0, 0.38, -2.56], [10, 0.16, 5], 0xc87655);
  for (let i = 0; i < 18; i++)
    line([
      [-5, 0.465, -i * 0.3],
      [5, 0.465, -i * 0.3],
    ]);
  for (let i = -10; i <= 10; i++)
    rod([i * 0.5, 0.46, -5], [i * 0.5, 1.14, -5], 0.025, trim);
  box([0, 1.14, -5], [10, 0.06, 0.06], trim);
  function plant(x: number, y: number, z: number, a: number) {
    rod([x, y, z], [x, y + 0.37 * a, z], a * 0.14, 0xad533f, a * 0.21);
    rod([x, y + 0.31 * a, z], [x, y + 0.38 * a, z], a * 0.23, 0xe78857);
    for (let i = 0; i < 9; i++) {
      const t = i * 2.4,
        b = y + (0.5 + rand() * 0.48) * a,
        u = x + Math.cos(t) * a * 0.23,
        v = z + Math.sin(t) * a * 0.23;
      rod([x, y + 0.32 * a, z], [u, b, v], 0.012 * a, 0x346755);
      solid(
        new T.SphereGeometry(1, 7, 5).scale(0.075 * a, 0.16 * a, 0.04 * a),
        i % 2 ? 0x598755 : 0x96ad59,
        [u, b - 0.115 * a, v],
        [0.4, t, 0.84],
        false,
      );
      if (i % 2)
        solid(
          new T.SphereGeometry(0.065 * a, 7, 5),
          [0xffbc43, 0xf47873, 0xffefe0][i % 3],
          [u, b + 0.04 * a, v],
          undefined,
          false,
        );
    }
  }
  for (let j = 0; j < 17; j++)
    if (j < 9 || j > 12)
      plant(
        j * 0.46 - 3.5,
        0.46,
        -3.9 + Math.sin(j) * 0.39,
        0.62 + rand() * 0.63,
      );
  plant(-1.74, 1.27, 0.14, 0.56);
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
    rod([3.74, y + 0.17, z], [3.71, y + 0.17, z], 0.027, red);
    for (let k = 0; k < 4; k++)
      line([
        [3.732, y - 0.09 + k * 0.05, z - 0.1],
        [3.732, y - 0.09 + k * 0.05, z + 0.07],
      ]);
  }
  // A single desk, facing the right wall. Looking along +X puts +Z on the right.
  box([2.79, 0.923, 2.75], [1.55, 0.14, 3.46], oak);
  for (let i = 0; i < 100; i++) {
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
  box([1.36, 0.57, 2.94], [0.79, 0.14, 0.77], trim);
  box([0.97, 0.76, 2.94], [0.12, 0.51, 0.77], trim, [0, 0, 0.13]);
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
      [3.18, 1.04 + i * 0.085, 4.12],
      [0.49, 0.08, 0.41],
      [blue, red, paper][i],
      [0, 0.1 * i, 0],
    );
  rod([3.25, 1, 3.13], [3.25, 1.04, 3.13], 0.15, ink);
  rod([3.25, 1, 3.13], [3.42, 1.83, 3.13], 0.03, ink);
  rod([3.42, 1.83, 3.13], [2.87, 1.98, 3.13], 0.03, ink);
  rod([2.87, 1.98, 3.13], [2.74, 1.72, 3.13], 0.075, red, 0.22);
  const bulb = new T.Mesh(
    new T.SphereGeometry(0.109),
    new T.MeshBasicMaterial({ color: 0xffed95 }),
  );
  bulb.position.set(2.74, 1.735, 3.13);
  scene.add(bulb);
  box([-0.56, 1.285, 0.17], [0.44, 0.022, 0.29], paper, [0, 0.16, 0]);
  line([
    [-0.77, 1.3, 0.07],
    [-0.54, 1.3, 0.23],
    [-0.36, 1.3, 0.02],
  ]);
  const lamp = new T.PointLight(0xffac52, 3, 3);
  lamp.position.set(2.64, 1.65, 3.23);
  scene.add(lamp);
  const screenLight = new T.PointLight(0x87c7ff, 1.2, 2.9);
  screenLight.position.set(2.88, 1.64, 2.05);
  scene.add(screenLight);
  const sky = new T.HemisphereLight(0xfff4df, 0xcbb7ba, 2),
    sun = new T.DirectionalLight(0xffedca, 2);
  sun.position.set(-3, 6, -5);
  scene.add(sky, sun);
  const paperRot: [number, number, number] = [-Math.PI / 2, 0, -Math.PI / 2];
  const book = canvas(1200, 800);
  book.fillStyle = "#fff1cb";
  book.fillRect(0, 0, 1200, 800);
  book.fillStyle = "#80a4ba66";
  for (let i = 0; i < 1200; i += 26) {
    book.fillRect(i, 0, 1.2, 800);
    book.fillRect(0, i, 1200, 1.2);
  }
  book.fillStyle = "#ab7959";
  book.fillRect(598, 0, 4, 800);
  book.strokeStyle = "#535475";
  book.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    book.strokeRect(61, 160 + i * 110, 69, 48);
    book.strokeRect(94, 208 + i * 110, 1, 62);
  }
  book.font = "30px monospace";
  book.fillStyle = "#535475";
  book.fillText("1010", 64, 126);
  box([2.5, 1.017, 3.63], [0.86, 0.042, 1.232], walnut);
  const graph = new T.CanvasTexture(book.canvas);
  sheet(1.2, 0.81, [2.5, 1.042, 3.63], paperRot, graph);
  box([2.42, 1.047, 3.18], [0.918, 0.008, 0.026], red);
  rod([2.21, 1.016, 4.32], [2.76, 1.016, 4.25], 0.019, 0xffbb28);
  rod([2.76, 1.016, 4.25], [2.81, 1.016, 4.244], 0.019, walnut, 0.001);
  const leaf = new T.PlaneGeometry(0.6, 0.803, 30, 1).translate(0.3, 0, 0);
  const uv = leaf.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, 0.5 - uv.getX(i) * 0.5);
  const page = new T.Mesh(
    leaf,
    new T.MeshBasicMaterial({ map: graph, side: T.DoubleSide }),
  );
  page.rotation.set(...paperRot);
  page.position.set(2.5, 1.055, 3.63);
  scene.add(page);
  const face: [number, number, number] = [0, -Math.PI / 2, 0];
  const image = new Image();
  const display = canvas(1512, 785),
    tex = new T.CanvasTexture(display.canvas);
  const screen = sheet(1.79, 0.93, [3.109, 1.64, 2.05], face, tex);
  let ascii: HTMLCanvasElement | undefined,
    last = -1,
    turn = -1;
  image.onload = () => {
    ascii = portrait(image, display.canvas, 460, true).still;
    last = -1;
  };
  image.src = "/art/eidolon-cli.png";
  return (night: boolean, p: number) => {
    sky.color.set(night ? 0x8799f1 : 0xfff6ec);
    sky.intensity = night ? settings.night : 1.98 * settings.day;
    sun.color.set(night ? 0x6289fb : 0xffe3be);
    sun.intensity = night ? 0.7 : 1.76;
    lamp.intensity = night ? 3.5 : 0.28;
    screenLight.intensity = night ? 1.15 : 0.13;
    const q = phase(p, 1.76, 1.98);
    if (q !== turn) {
      turn = q;
      const attr = leaf.attributes.position;
      for (let i = 0; i < attr.count; i++) {
        const a = (i % 31) / 30,
          theta = q * Math.PI - 0.42 * a * Math.sin(q * Math.PI);
        attr.setX(i, 0.6 * a * Math.cos(theta));
        attr.setZ(i, 0.48 * a * Math.sin(theta));
      }
      attr.needsUpdate = true;
      page.frustumCulled = false;
    }
    screen.material.color.setScalar(1 - 0.97 * phase(p, 2.85, 2.982));
    const blend = Math.round(phase(p, 2.61, 2.95) * 30) / 30;
    if (ascii && blend !== last) {
      last = blend;
      display.fillStyle = "#131926";
      display.fillRect(0, 0, 1512, 785);
      display.drawImage(ascii, 0, 0, 1512, 785);
      display.globalAlpha = blend;
      display.drawImage(image, 0, 0, 1512, 785);
      display.globalAlpha = 1;
      tex.needsUpdate = true;
    }
  };
}
