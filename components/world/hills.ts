import * as T from "three";
import { randomSequence } from "../story/world";
import type { Studio } from "./studio";
import { settings } from "./path";
export function hills(s: Studio) {
  const { canvas, scene, box, rod, line } = s;
  // Cylinders meet at the rear of the room. Draw each depth separately for parallax.
  function layer(r: number, night: boolean, near: boolean) {
    const w = 6144,
      h = 1728,
      scale = innerWidth < 760 ? 0.5 : 0.75,
      top = near ? 870 : 0;
    const c = canvas(w * scale, (h - top) * scale),
      rand = randomSequence(near ? 63 : 41);
    c.scale(scale, scale);
    c.translate(0, -top);
    const pen = night ? "#191e39" : "#394761";
    function poly(points: number[], color: string, l = 1.5) {
      c.beginPath();
      for (let i = 0; i < points.length; i += 2)
        c.lineTo(points[i], points[i + 1]);
      c.closePath();
      c.fillStyle = color;
      c.fill();
      c.lineWidth = l;
      c.strokeStyle = pen;
      if (l) c.stroke();
    }
    function rect(
      x: number,
      y: number,
      a: number,
      b: number,
      color: string,
      l = 0,
    ) {
      c.fillStyle = color;
      c.fillRect(x, y, a, b);
      if (l) {
        c.strokeStyle = pen;
        c.lineWidth = l;
        c.strokeRect(x, y, a, b);
      }
    }
    function dot(x: number, y: number, r: number, color: string) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
    if (!near) {
      const sky = c.createLinearGradient(0, 130, 0, 955);
      sky.addColorStop(0, night ? "#101731" : "#589acd");
      sky.addColorStop(0.72, night ? "#324473" : "#a6dae8");
      sky.addColorStop(1, night ? "#77648a" : "#ffedd0");
      c.fillStyle = sky;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 1200; i++) {
        const x = rand() * w,
          y = rand() * 850,
          a = rand() * 1.7;
        if (night) dot(x, y, a, "#fff6cb");
      }

      // Long, broken banks of cumulus with a darker scalloped underside.
      for (let k = 0; k < 23; k++) {
        const x = k * 272 + rand() * 92,
          y = 430 + rand() * 350;
        if (Math.abs(x - 3020) < 270 && y > 575) continue;
        const w = 96 + rand() * 284,
          h = 28 + rand() * 76;
        const puffs = Array.from({ length: 39 }, (_, j) => {
          const u = j / 38,
            f = Math.sin(Math.PI * u);
          return [
            x + u * w,
            y - (0.5 + 0.37 * Math.cos(u * 9)) * f * h - rand() * 11,
            3 + f * h * (0.16 + rand() * 0.24),
          ];
        });
        const high = night ? "#525c89" : "#fffbef",
          mid = night ? "#394578" : "#d9ecf3",
          low = night ? "#293564" : "#a0c6dc";
        for (const [dy, col] of [
          [14, low],
          [6, mid],
          [-5, high],
        ] as const) {
          poly(
            [
              x,
              y + dy,
              ...puffs.flatMap(([xx, yy]) => [xx, yy + dy]),
              x + w,
              y + dy,
            ],
            col,
            0,
          );
          for (const [xx, yy, rr] of puffs) dot(xx, yy + dy, rr, col);
        }
        for (let j = 0; j < 30; j++) {
          const [xx, yy, rr] = puffs[Math.floor(rand() * puffs.length)];
          dot(xx, yy + rr, rr * rand() * 0.4, mid);
          rect(xx - 21, yy + rr, rand() * 30, 1.4, mid);
        }
        for (let j = 0; j < 10; j++)
          rect(
            x + rand() * w - 60,
            y + rand() * 21,
            rand() * 110,
            rand() * 3,
            mid,
          );
      }
      for (let i = 0; i < 3; i++) {
        const ridge = [0, h];
        for (let x = 0; x <= w; x += 6)
          ridge.push(
            x,
            860 +
              37 * i +
              42 * Math.sin(x / 160 + i) +
              21 * Math.cos(x / 61) +
              rand() * 10,
          );
        poly(
          [...ridge, w, h],
          (night
            ? ["#4f567f", "#373e68", "#252f54"]
            : ["#94bed4", "#719bb2", "#648e98"])[i],
          0,
        );
      }
      if (night) {
        const moonX = innerWidth / innerHeight < 0.93 ? 3196 : 3540;
        dot(moonX, 538, 57, "#fff4cb");
        dot(moonX - 24, 517, 49, "#273972");
      }
      const x = 2655,
        y = 876;
      poly(
        [x - 14, y, x - 5, y - 167, x + 5, y - 167, x + 15, y],
        night ? "#2c3658" : "#ede1cd",
      );
      rect(x - 2, y - 273, 4, 111, pen);
      rect(x - 8, y - 183, 16, 54, pen);
      for (let j = 0; j < 3; j++)
        rect(
          x - 21,
          y - 168 + j * 8,
          42,
          7,
          j === 1 ? "#d97852" : "#ebdfcf",
          2,
        );
      dot(x, y - 275, 4, "#ff7759");
    }
    for (let row = 0; row < (near ? 2 : 3); row++) {
      let x = -10;
      while (x < w) {
        const a = (near ? 84 : 27) * (1 + rand() * 1.6),
          y =
            (near ? 1010 : 896) +
            row * (near ? 115 : 47) +
            rand() * 78 +
            Math.sin(x / 184) * 38;
        const wall = (
          night
            ? ["#555479", "#444569", "#333655", "#695d78"]
            : ["#f6cfaf", "#f6ecd4", "#eed1ae", "#b5cfd1"]
        )[Math.floor(rand() * 4)];
        const roof = (
          night
            ? ["#323557", "#2e304f", "#593d5f"]
            : ["#db6951", "#558199", "#ec895c"]
        )[Math.floor(rand() * 3)];
        const l = near ? 2 : 1;
        rect(x, y, a, 623, wall, l);
        rect(x + a * 0.69, y, a * 0.31, 620, night ? "#282e52" : "#968b91", l);
        for (let j = 0; j < 3; j++)
          for (let k = 0; k < 3; k++) {
            const u = x + a * (0.06 + k * 0.21),
              v = y + a * (0.13 + j * 0.35);
            rect(
              u,
              v,
              a * 0.145,
              a * 0.19,
              rand() > 0.51 && night
                ? "#ffd598"
                : night
                  ? "#222a46"
                  : "#52627a",
              l,
            );
            if (near) {
              rect(
                u + 1,
                v + 1,
                a * 0.14,
                a * 0.05,
                night ? "#272a4333" : "#a6cadc77",
              );
              rect(u - 2, v - 2, a * 0.173, 2, pen);
              rect(u + 1, v + 4, 2, a * 0.145, "#ffdfab66");
            }
            rect(u + a * 0.065, v, 1, a * 0.19, wall);
            rect(u - 2, v + a * 0.19, a * 0.17, 3, pen);
          }
        if (rand() > 0.39) {
          poly(
            [
              x - a * 0.1,
              y + 5,
              x + a * 0.17,
              y - a * 0.22,
              x + a * 0.76,
              y - a * 0.22,
              x + a * 1.08,
              y + 5,
            ],
            roof,
            l,
          );
          for (let k = 0; k < 14; k++) {
            const u = x + a * (0.17 + k * 0.043);
            poly(
              [u, y - a * 0.22, u - a * 0.26, y + 4, u - a * 0.25, y + 4],
              pen,
              0,
            );
          }
        } else {
          rect(x - 4, y - 7, a + 8, 10, wall, l);
          rect(x + a * 0.56, y - a * 0.19, a * 0.23, a * 0.14, wall, l);
          rect(x + a * 0.25, y - a * 0.48, 2, a * 0.48, pen);
          rect(x + a * 0.14, y - a * 0.39, a * 0.22, 2, pen);
        }
        x += a * 0.96;
      }
    }
    const texture = new T.CanvasTexture(c.canvas);
    texture.colorSpace = T.SRGBColorSpace;
    const mesh = new T.Mesh(
      new T.CylinderGeometry(
        r,
        r,
        (r * (h - top) * Math.PI * 2) / w,
        128,
        1,
        true,
      ),
      new T.MeshBasicMaterial({
        map: texture,
        side: T.BackSide,
        alphaTest: 0.4,
      }),
    );
    mesh.renderOrder = near ? 1 : 2;
    mesh.position.y = 2.5 - (top * r * Math.PI) / w;
    scene.add(mesh);
    return mesh;
  }
  const layers = [false, true].map((n) => [
    layer(58, n, false),
    layer(17, n, true),
  ]);
  for (let i = 0; i < 8; i++) {
    const x = i * 3.4 - 12;
    box([x, -1.8, -10 - (i % 3)], [3.28, 4.6, 3], 0xe2c4a8);
    for (let j = -1; j <= 1; j += 2)
      box(
        [x + j * 0.91, 0.74, -10 - (i % 3)],
        [2.06, 0.13, 3.4],
        i % 3 ? 0xb9624c : 0x657f8a,
        [0, 0, -j * 0.33],
      );
    const front = -8.49 - (i % 3);
    // Deep eaves, timber sashes and the shadow beneath the ridge.
    box([x, 0.39, front], [3.33, 0.095, 0.15], 0x664841, undefined, false);
    box([x, 1.106, front - 1.52], [0.14, 0.1, 3.52], 0x594544);
    for (const side of [-1, 1]) {
      box(
        [x + side * 1.55, -0.27, front],
        [0.1, 1.28, 0.126],
        0x64505a,
        undefined,
        false,
      );
      for (let k = 0; k < 7; k++) {
        const z = front - 0.28 * k;
        line([
          [x + side * 0.08, 1.098, z],
          [x + side * 1.86, 0.486, z],
        ]);
      }
    }
    if (i % 3 === 1) {
      const a = x + 0.31;
      line([
        [a, 1, front],
        [a + 0.015, 1.78, front],
        [a + 0.32, 1.86, front],
      ]);
      for (let j = 0; j < 4; j++)
        line([
          [a - 0.18 + j * 0.1, 1.58, front],
          [a - 0.18 + j * 0.1, 1.86, front],
        ]);
    }
    for (let j = -1; j < 2; j++) {
      const u = x + j * 0.88;
      box([u, -0.24, front], [0.53, 0.66, 0.04], 0x46546a);
      box([u, 0.11, front], [0.64, 0.065, 0.124], 0x6c5956, undefined, false);
      box(
        [u, -0.24, front + 0.028],
        [0.03, 0.66, 0.03],
        0xc4b597,
        undefined,
        false,
      );
      line([
        [u - 0.25, -0.06, front + 0.04],
        [u + 0.25, -0.06, front + 0.04],
      ]);
    }
  }
  for (const x of [-6, 6])
    rod([x, -0.1, -6.7], [x, 3.2, -6.7], 0.043, 0x43435b);
  const wire = (x: number) => 1.76 + x * x * 0.039;
  for (let i = -30; i < 30; i++)
    line([
      [i / 5, wire(i / 5), -6.7],
      [(i + 1) / 5, wire((i + 1) / 5), -6.7],
    ]);
  const laundry = [-5.34, -4.19, -3.12, 3.35, 4.24, 5.37].map((x, i) => {
    const y = wire(x);
    for (const a of [-0.25, 0.25])
      box([x + a, y + 0.07 * x * a, -6.65], [0.05, 0.18, 0.05], 0x986347);
    const cloth = canvas(144, 174);
    cloth.fillStyle = ["#f8eccb", "#ba6151", "#567799"][i % 3];
    cloth.strokeStyle = "#32334a";
    cloth.lineWidth = 3;
    const cut = new Path2D(
      i % 2
        ? "M1 2H143L138 167L7 172Z"
        : "M24 2H120L142 43L119 58L115 49L120 154L22 162L28 44L21 55L1 38Z",
    );
    cloth.fill(cut);
    cloth.stroke(cut);
    cloth.clip(cut);
    cloth.fillStyle = "#30314642";
    cloth.fill(
      new Path2D(
        "M26 0L45 96L39 41L77 151L56 15L124 105L125 28L143 92V174H0V12Z",
      ),
    );
    cloth.fillStyle = "#fff8e688";
    for (let j = 0; j < 2; j++) cloth.fillRect(0, 129 + j * 11, 144, 4);
    const mesh = s.sheet(
      0.84,
      1.01,
      [x, y, -6.7],
      [0, 0, 0.07 * x],
      new T.CanvasTexture(cloth.canvas),
      true,
    );
    mesh.geometry.translate(0, -0.5, 0);
    return mesh;
  });
  const flock = canvas(512, 144);
  flock.strokeStyle = "#36485d";
  flock.lineWidth = 4;
  flock.stroke(
    new Path2D(
      "M8 65Q29 57 45 74Q51 55 75 50 M110 96Q130 97 142 111Q152 89 171 88 M221 36Q250 34 263 45Q269 27 295 24 M382 101Q401 94 409 110Q420 92 444 91",
    ),
  );
  const birds = s.sheet(
    3.1,
    0.9,
    [-6, 6, -15],
    [0, 0, 0],
    new T.CanvasTexture(flock.canvas),
    true,
  );
  const bubbles = Array.from({ length: settings.bubbles }, (_, i) => {
    const c = canvas(128, 128);
    const g = c.createLinearGradient(0, 0, 85, 118);
    for (const [t, col] of ["#fff", "#aff4ff", "#efabdf", "#fffbd2"].entries())
      g.addColorStop(t / 3, col);
    c.strokeStyle = g;
    c.lineWidth = 3;
    c.beginPath();
    c.arc(64, 64, 58, 0, 7);
    c.stroke();
    c.lineWidth = 8;
    c.lineCap = "round";
    c.beginPath();
    c.arc(64, 64, 49, 3.63, 4.17);
    c.stroke();
    c.fillStyle = "#ffffffa0";
    c.fillRect(44, 14, 6, 6);
    const m = s.sheet(
      0.11 + (i % 4) * 0.05,
      0.11 + (i % 4) * 0.05,
      [0, 0, 0],
      [0, 0, 0],
      new T.CanvasTexture(c.canvas),
      true,
    );
    return m;
  });
  return (night: boolean, time: number, p: number) => {
    birds.visible = !night && p < 1.55;
    birds.position.x = -6 + 2.7 * Math.sin(0.081 * time);
    birds.position.y = 6.4 + 0.36 * Math.sin(0.19 * time);
    laundry.forEach((m, i) => {
      m.rotation.x =
        0.16 +
        0.085 * Math.sin(time * 1.4 + i * 0.81) +
        0.051 * Math.sin(time * 0.74 + i);
      m.rotation.y = 0.04 * Math.sin(time * 0.94 + i);
      m.material.color.set(night ? 0x76759b : 0xffffff);
    });
    layers.forEach((pair, i) =>
      pair.forEach(
        (m) => (m.visible = i === Number(night) && (p < 1.74 || p > 3.28)),
      ),
    );
    bubbles.forEach((b, i) => {
      b.visible = !night && p < 1.6;
      b.position.set(
        (i % 2 ? 1 : -1) * (1.12 + (i % 5) * 0.39) +
          0.13 * Math.cos(time * 0.61 + i),
        1.1 + ((i * 1.67 + time * 0.13) % 3.7),
        -0.32 - (i % 4) * 0.79,
      );
    });
  };
}
