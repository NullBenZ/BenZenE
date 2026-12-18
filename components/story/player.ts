import { plane, surface, type Point, type Context } from "./geometry";

type Part = {
  center: Point;
  size: Point;
  uv: [number, number];
  layer: [number, number];
};
const body: Part[] = [
  { center: [-2, 26, 0], size: [4, 12, 4], uv: [0, 16], layer: [0, 32] },
  { center: [2, 26, 0], size: [4, 12, 4], uv: [16, 48], layer: [0, 48] },
  { center: [0, 14, 0], size: [8, 12, 4], uv: [16, 16], layer: [16, 32] },
  { center: [-6, 14, 0], size: [4, 12, 4], uv: [40, 16], layer: [40, 32] },
  { center: [6, 14, 0], size: [4, 12, 4], uv: [32, 48], layer: [48, 48] },
];
const head: Part = {
  center: [0, 4, 0],
  size: [8, 8, 8],
  uv: [0, 0],
  layer: [32, 0],
};

// Temporary original 64px classic-arm skin. Supply a local PNG to override.
function placeholder() {
  const ctx = surface(64);
  function rect(x: number, y: number, w: number, h: number, color: string) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  const skin = "#cb875b",
    hair = "#291f23",
    coat = "#242b3c",
    boots = "#342c34";
  rect(0, 0, 32, 16, hair);
  rect(8, 10, 8, 6, skin);
  rect(8, 10, 2, 1, hair);
  rect(14, 10, 2, 2, hair);
  rect(11, 10, 1, 2, hair);
  for (const x of [9, 13]) rect(x, 12, 2, 1, "#f7e7d9");
  for (const x of [10, 13]) rect(x, 12, 1, 1, "#252433");
  rect(11, 14, 2, 1, "#995542");
  rect(40, 8, 8, 1, "#453137");
  rect(46, 9, 2, 2, hair);
  rect(40, 9, 3, 2, hair);
  rect(41, 10, 1, 2, hair);
  rect(46, 10, 2, 1, "#719aff");
  for (const [
    i,
    {
      uv: [u, v],
    },
  ] of body.entries()) {
    const leg = i < 2;
    const span = i === 2 ? 24 : 16;
    rect(u, v, span, 16, leg ? "#35394b" : coat);
    rect(u, v + 13, span, 3, leg ? boots : i === 2 ? "#222633" : skin);
    rect(u, v + 11, span, 1, leg ? "#67627a" : "#222633");
    if (leg) {
      rect(u + (i === 0 ? 7 : 4), v + 4, 1, 12, "#353145");
      rect(u + 5, v + 9, 2, 1, "#655f7a");
    }
    if (i >= 3) {
      rect(u, v + 6, span, 2, "#476cca");
      rect(u + (i === 3 ? 7 : 4), v + 5, 1, 8, "#282f42");
    }
  }
  rect(20, 20, 8, 2, "#476cca");
  rect(23, 22, 2, 4, "#80a4fe");
  rect(24, 26, 1, 6, "#222633");
  rect(21, 29, 2, 1, "#74788c");
  rect(26, 29, 2, 1, "#74788c");
  return ctx.canvas;
}

export function player(ctx: Context, skinUrl?: string) {
  let texture: CanvasImageSource = placeholder();
  let disposed = false;
  let x = 0,
    y = 0,
    targetX = 0,
    targetY = 0,
    frame = 0;
  function paint() {
    ctx.resetTransform();
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.imageSmoothingEnabled = false;
    const scale = ctx.canvas.height / 37;
    const commands: { depth: number; draw: () => void }[] = [];
    function part(
      { center, size, uv, layer }: Part,
      isHead: boolean,
      outer: boolean,
    ) {
      const yaw = isHead ? 0.15 + x * 0.82 : 0.17 + x * 0.24;
      const pitch = isHead ? 0.08 + y * 0.51 : 0;
      const [w, h, d] = size;
      const [u, v] = outer ? layer : uv;
      const extra = outer ? (isHead ? 0.5 : 0.24) : 0;
      function point(i: number, j: number, k: number): Point {
        const a = i * (w / 2 + extra) + center[0],
          b = j * (h / 2 + extra),
          c = k * (d / 2 + extra);
        const up = b * Math.cos(pitch) + c * Math.sin(pitch) + center[1] - 16;
        const z = c * Math.cos(pitch) - b * Math.sin(pitch);
        const right = a * Math.cos(yaw) + z * Math.sin(yaw);
        const depth = z * Math.cos(yaw) - a * Math.sin(yaw);
        return [
          ctx.canvas.width / 2 + right * scale,
          ctx.canvas.height / 2 + (up + depth * 0.055) * scale,
          depth - up * 0.055,
        ];
      }
      function face(
        a: Point,
        b: Point,
        c: Point,
        s: number,
        t: number,
        width: number,
        height: number,
        shade: number,
      ) {
        if ((b[0] - a[0]) * (c[1] - a[1]) <= (b[1] - a[1]) * (c[0] - a[0]))
          return;
        commands.push({
          depth: (b[2] + c[2]) / 2,
          draw: () =>
            plane(
              ctx,
              texture,
              a,
              b,
              c,
              u + s,
              v + t,
              width,
              height,
              outer ? 0 : shade,
            ),
        });
      }
      const A = point(-1, -1, 1),
        B = point(1, -1, 1),
        C = point(-1, 1, 1),
        D = point(1, 1, 1);
      const E = point(-1, -1, -1),
        F = point(1, -1, -1),
        G = point(-1, 1, -1);
      face(A, B, C, d, d, w, h, 0);
      face(E, A, G, 0, d, d, h, 0.22);
      face(B, F, D, d + w, d, d, h, 0.2);
      face(E, F, A, d, 0, w, d, 0);
      face(C, D, G, d + w, 0, w, d, 0.26);
    }
    for (const group of [body, [head]]) {
      for (const item of group)
        for (const outer of [false, true]) part(item, item === head, outer);
      commands.sort((a, b) => a.depth - b.depth).forEach((cmd) => cmd.draw());
      commands.length = 0;
    }
    ctx.resetTransform();
  }
  paint();
  if (skinUrl) {
    const skin = new Image();
    skin.src = skinUrl;
    void skin
      .decode()
      .then(() => {
        if (
          !disposed &&
          skin.naturalWidth === 64 &&
          skin.naturalHeight === 64
        ) {
          texture = skin;
          paint();
        }
      })
      .catch(() => {
        /* Keep the temporary skin. */
      });
  }
  function tick() {
    frame = 0;
    x += (targetX - x) * 0.19;
    y += (targetY - y) * 0.19;
    if (Math.abs(targetX - x) + Math.abs(targetY - y) > 0.002)
      frame = requestAnimationFrame(tick);
    else {
      x = targetX;
      y = targetY;
    }
    paint();
  }
  return {
    look(horizontal: number, vertical: number) {
      targetX = Math.tanh(horizontal);
      targetY = Math.tanh(vertical);
      if (!frame) frame = requestAnimationFrame(tick);
    },
    reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      x = y = targetX = targetY = 0;
      paint();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
    },
  };
}
