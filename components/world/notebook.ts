import * as T from "three";
import type { Studio } from "./studio";
import { phase } from "../story/portrait";

export function notebook(s: Studio) {
  const { box, canvas, scene } = s;
  const pages = Array.from(
    document.querySelectorAll<HTMLCanvasElement>(".leaf canvas"),
  );
  const textures = pages.map((el) => new T.CanvasTexture(el));
  const draft = canvas(600, 810);
  draft.fillStyle = "#f9edcf";
  draft.fillRect(0, 0, 600, 810);
  draft.strokeStyle = "#627a9736";
  for (let i = 0; i < 810; i += 28) {
    draft.strokeRect(0, i, 600, 0.6);
    draft.strokeRect(i, 0, 0.6, 810);
  }
  draft.strokeStyle = "#444463b0";
  draft.lineCap = "round";
  draft.lineWidth = 4;
  draft.stroke(
    new Path2D(
      "M90 216L238 237L409 99L328 252L515 266L403 375L321 383L163 519L209 345Z M90 216L328 252L321 383L209 345L238 237M163 519L328 252L403 375L515 266M238 237L321 383M235 624Q294 670 430 523L391 527M430 523L423 557",
    ),
  );
  const reverse = canvas(600, 810);
  reverse.drawImage(draft.canvas, 0, 0);
  reverse.fillStyle = "#fbebd6ed";
  reverse.fillRect(0, 0, 600, 810);
  reverse.strokeStyle = "#41456585";
  reverse.lineWidth = 3;
  reverse.stroke(
    new Path2D(
      "M153 187Q194 124 253 147L302 87L300 176Q377 263 256 289Q127 314 122 231L105 129L153 187M140 217q21 15 46 0M211 213q21 16 42 -1M184 242l10 8l10 -10ZM169 242l-78 -8M164 252L77 263M232 241l79 -18M232 250l93 4",
    ),
  );
  const study = new T.CanvasTexture(reverse.canvas);
  const drawing = new T.CanvasTexture(draft.canvas);
  for (const t of [...textures, drawing, study]) {
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
  }
  box([2.5, 1.006, 3.63], [0.862, 0.026, 1.246], 0x744239);
  for (const side of [-1, 1]) {
    box(
      [2.5, 1.033, 3.63 + side * 0.297],
      [0.815, 0.029, 0.592],
      0xe3c9a0,
      undefined,
      false,
    );
    for (let j = 0; j < 3; j++)
      box(
        [2.5, 1.022 + j * 0.009, 3.63 + side * 0.298],
        [0.817, 0.003, 0.591],
        0xba8c64,
        undefined,
        false,
      );
  }
  box([2.468, 1.02, 3.61], [0.99, 0.006, 0.023], 0xc8493d);
  // Paper coordinates run right along +Z and up the page along +X.
  const group = new T.Group();
  group.rotation.set(-Math.PI / 2, 0, -Math.PI / 2);
  group.position.set(2.5, 1.05, 3.63);
  scene.add(group);
  const n = 40,
    m = 10;
  function leaf(map: T.Texture, side: T.Side, reverse = false) {
    const g = new T.PlaneGeometry(0.6, 0.81, n, m);
    const uv = g.attributes.uv;
    if (reverse) for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
    const o = new T.Mesh(g, new T.MeshBasicMaterial({ map, side }));
    o.frustumCulled = false;
    group.add(o);
    return o;
  }
  const left = leaf(study, T.BackSide, true),
    right = leaf(textures[1], T.FrontSide);
  const front = leaf(drawing, T.FrontSide),
    back = leaf(textures[0], T.BackSide, true);
  // Integrate tangent along the page so arc length stays constant. The
  // outside corner trails the top of the binding, then settles under gravity.
  function bend(page: typeof front, q: number, offset: number) {
    const a = page.geometry.attributes.position;
    for (let row = 0; row <= m; row++) {
      let x = 0,
        z = offset;
      const t = q * Math.PI;
      for (let col = 0; col <= n; col++) {
        const u = col / n,
          theta = t + Math.sin(t) * (0.59 - 1.34 * u + 0.32 * (0.5 - row / m));
        if (col) {
          x += 0.015 * Math.cos(theta);
          z += 0.015 * Math.sin(theta);
        }
        const i = row * (n + 1) + col;
        a.setXYZ(
          i,
          x,
          0.405 - (0.81 * row) / m,
          z + 0.009 * Math.sin(u * Math.PI),
        );
      }
    }
    a.needsUpdate = true;
  }
  bend(left, 1, 0);
  bend(right, 0, 0);
  const mobile = leaf(textures[0], T.FrontSide);
  const verso = leaf(textures[1], T.BackSide, true);
  let last = -1,
    old = -2;
  return (q: number, page: number, time: number) => {
    const t = phase(q, 1.63, 1.97);
    if (page !== old) {
      mobile.visible = verso.visible = page >= 0;
      right.material.map = page >= 0 ? drawing : textures[1];
      back.material.map = page >= 0 ? study : textures[0];
      if (page >= 0) {
        bend(mobile, page, 0.008);
        bend(verso, page, 0.008);
      }
      old = page;
    }
    if (t === last) return;
    group.rotation.x =
      -Math.PI / 2 + 0.002 * Math.sin(time * 2) * Math.sin(t * Math.PI);
    last = t;
    bend(front, t, 0.003);
    bend(back, t, 0.003);
    right.material.color.setScalar(0.72 + 0.28 * phase(t, 0, 0.53));
    left.material.color.setScalar(1 - 0.36 * phase(t, 0.45, 1));
    front.material.color.setScalar(0.97 - 0.3 * Math.sin(Math.PI * t));
    back.material.color.setScalar(1 - 0.29 * Math.sin(Math.PI * t));
  };
}
