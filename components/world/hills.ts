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
      scale = innerWidth < 760 ? 0.5 : 1;
    const c = canvas(w * scale, h * scale),
      rand = randomSequence(near ? 63 : 41);
    c.scale(scale, scale);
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
      sky.addColorStop(0, night ? "#101736" : "#499de6");
      sky.addColorStop(0.72, night ? "#31457d" : "#98daf8");
      sky.addColorStop(1, night ? "#997d99" : "#ffedd0");
      c.fillStyle = sky;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 1200; i++) {
        const x = rand() * w,
          y = rand() * 850,
          a = rand() * 1.7;
        if (night) dot(x, y, a, "#fff6cb");
      }

      for (let k = 0; k < 32; k++) {
        const x = k * 206 + rand() * 72,
          y = 430 + rand() * 406;
        if (Math.abs(x - 3010) < 290 && y > 525 && y < 790) continue;
        const sizes = Array.from({ length: 12 }, (_, i) => [
          x + i * 22,
          y - rand() * 15,
          14 + Math.sin(i * 0.29) * rand() * 79,
        ]);
        for (const [dx, dy, color] of [
          [0, 3, night ? "#252e59" : "#709dc8"],
          [0, 0, night ? "#424d83" : "#d1e9fb"],
          [-7, -14, night ? "#616695" : "#fffaf0"],
        ] as const)
          for (const [xx, yy, rr] of sizes) dot(xx + dx, yy + dy, rr, color);
        rect(x - 45, y + 29, 250, 4, night ? "#434e7e" : "#fffaf0");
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
              night && rand() > 0.47 ? "#ffd585" : "#455470",
              l,
            );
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
      new T.CylinderGeometry(r, r, (r * h * Math.PI * 2) / w, 128, 1, true),
      new T.MeshBasicMaterial({
        map: texture,
        side: T.BackSide,
        alphaTest: 0.4,
      }),
    );
    mesh.renderOrder = near ? 1 : 2;
    mesh.position.y = 2.5;
    scene.add(mesh);
    return mesh;
  }
  const layers = [false, true].map((n) => [
    layer(58, n, false),
    layer(17, n, true),
  ]);
  for (let i = 0; i < 8; i++) {
    const x = i * 3.4 - 12;
    box([x, -1.8, -10 - (i % 3)], [3.28, 4.6, 3], 0xffd9b1);
    for (let j = -1; j <= 1; j += 2)
      box(
        [x + j * 0.91, 0.74, -10 - (i % 3)],
        [2.06, 0.13, 3.4],
        i % 3 ? 0xcc6146 : 0x657f8a,
        [0, 0, -j * 0.33],
      );
    for (let j = -1; j < 2; j++)
      box([x + j * 0.88, -0.24, -8.49 - (i % 3)], [0.53, 0.66, 0.04], 0x34405c);
  }
  for (const x of [-6, 6])
    rod([x, -0.1, -6.7], [x, 3.2, -6.7], 0.043, 0x43435b);
  const wire = (x: number) => 1.76 + x * x * 0.039;
  for (let i = -30; i < 30; i++)
    line([
      [i / 5, wire(i / 5), -6.7],
      [(i + 1) / 5, wire((i + 1) / 5), -6.7],
    ]);
  for (const [i, x] of [-5.34, -4.19, -3.12, 3.35, 4.24, 5.37].entries()) {
    const y = wire(x);
    box(
      [x, y - 0.43, -6.7],
      [0.73, 0.93, 0.034],
      [0xfcf3df, 0xe47b5b, 0x638cb1][i % 3],
      [0.14, 0.09, 0.07 * x],
    );
    for (const a of [-0.25, 0.25])
      box([x + a, y + 0.07 * x * a, -6.65], [0.05, 0.18, 0.05], 0x986347);
  }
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
    layers.forEach((pair, i) =>
      pair.forEach((m) => (m.visible = i === Number(night))),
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
