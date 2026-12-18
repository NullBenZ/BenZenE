import { spritePath } from "../flowers";
import { plane, surface, type Point } from "./geometry";

const blooms = [
  "poppy",
  "dandelion",
  "blue-orchid",
  "oxeye-daisy",
  "red-tulip",
  "allium",
  "pink-tulip",
  "cornflower",
  "sunflower",
  "lilac",
];
export async function loadBlooms() {
  return Promise.all(
    blooms.map(async (name) => {
      const image = new Image();
      image.src = spritePath(name);
      await image.decode().catch(() => {});
      return image;
    }),
  );
}

const palette = {
  sod: ["#7dae39", "#89b941", "#739f38", "#9bc84a"],
  dirt: ["#92613f", "#795036", "#ab7953", "#885535", "#706354"],
  stone: ["#888988", "#787d81", "#959592", "#676b6f"],
  bark: ["#543827", "#76512d", "#906c3e", "#694224"],
  leaf: ["#356222", "#46782c", "#588d2b", "#679e33", "#3c7027"],
  water: ["#419aa8", "#54b4bc", "#3695a2", "#62c1bc"],
  path: ["#c29755", "#b48b53", "#d2a966", "#b88844"],
};
type Material = keyof typeof palette;
type Block = {
  x: number;
  y: number;
  z: number;
  kind: Material;
  flower?: number;
};

export function randomSequence(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

function textures() {
  const random = randomSequence(362);
  function tile(kind: Material, side = false) {
    const ctx = surface(16);
    for (let x = 0; x < 16; x++) {
      const edge = 3 + Math.floor(random() * 3);
      const stripe = Math.floor(random() * 4);
      for (let y = 0; y < 16; y++) {
        const colors = palette[side && y >= edge ? "dirt" : kind];
        const vertical = kind === "bark" && random() < 0.8;
        ctx.fillStyle =
          colors[vertical ? stripe : Math.floor(random() * colors.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return ctx.canvas;
  }
  return {
    sod: tile("sod"),
    grass: tile("sod", true),
    dirt: tile("dirt"),
    stone: tile("stone"),
    leaf: tile("leaf"),
    bark: tile("bark"),
    water: tile("water"),
    path: tile("path"),
  };
}

function build(garden: boolean, half: number) {
  const blocks = new Map<string, Block>();
  function add(
    x: number,
    y: number,
    z: number,
    kind: Material,
    flower?: number,
  ) {
    blocks.set([x, y, z].join(), { x, y, z, kind, flower });
  }
  const random = randomSequence(163);
  for (let x = -half; x <= half; x++)
    for (let z = -3; z <= 3; z++) {
      const edge = Math.hypot(x / half, z / 3.6);
      if (!garden && edge > 1.09) continue;
      const pond = garden
        ? Math.abs(x - Math.round(Math.sin(z * 0.6) * 2)) <= 1
        : x >= 1 && x <= 2 && z >= 0 && z <= 1;
      const step = garden
        ? Math.abs(x) > 3 && z < -1
          ? 1
          : 0
        : z < 0 && x <= 0
          ? 1
          : 0;
      const depth = garden
        ? 1
        : 1 + Math.round((1 - edge) * 3 + random() * 0.65);
      for (let y = step - depth; y < step; y++)
        add(x, y, z, y < step - 1 ? "stone" : "dirt");
      const path =
        garden && !pond && x === Math.round(Math.sin(z * 0.6) * 2) + 2;
      const flower =
        random() < (garden ? 0.53 : 0.23)
          ? Math.floor(random() * blooms.length)
          : undefined;
      add(
        x,
        step,
        z,
        pond ? "water" : path ? "path" : "sod",
        pond || path ? undefined : flower,
      );
    }
  function tree(x: number, z: number) {
    for (let y = 2; y <= 5; y++) add(x, y, z, "bark");
    for (let y = 4; y <= 7; y++) {
      const r = y < 6 ? 2 : 1;
      for (let a = -r; a <= r; a++)
        for (let b = -r; b <= r; b++) {
          if (
            Math.abs(a) + Math.abs(b) === r * 2 &&
            (y !== 5 || random() < 0.5)
          )
            continue;
          if (y <= 5 && !a && !b) continue;
          add(x + a, y, z + b, "leaf");
        }
    }
  }
  if (garden) {
    tree(-half + 3, -2);
    if (half > 9) tree(half - 3, -2);
  } else {
    tree(-1, -1);
    add(-2, 0, 2, "sod", 0);
    add(1, 0, 3, "sod", 3);
    add(3, 0, -1, "sod", 9);
  }
  return blocks;
}

// Back-to-front orthographic cubes. Only outward-facing, exposed faces are drawn.
export function world(images: HTMLImageElement[], garden = false, ratio = 1) {
  const half = garden ? Math.max(6, Math.round(ratio * 6)) : 4;
  const ctx = surface(
    garden ? Math.round(440 * ratio) : 560,
    garden ? 440 : 560,
  );
  const tiles = textures();
  // Each exposed face reuses one of two fixed lighting levels.
  function shadeTiles(alpha: number) {
    const shaded = { ...tiles };
    for (const key of Object.keys(tiles) as (keyof typeof tiles)[]) {
      const face = surface(16);
      face.drawImage(tiles[key], 0, 0);
      face.fillStyle = `rgba(0,0,0,${alpha})`;
      face.fillRect(0, 0, 16, 16);
      shaded[key] = face.canvas;
    }
    return shaded;
  }
  const frontTiles = shadeTiles(0.14);
  const rightTiles = shadeTiles(0.32);
  const blocks = build(garden, half);
  const items = [...blocks.values()]
    .map((block) => {
      const { x, y, z } = block;
      return {
        ...block,
        top: !blocks.has([x, y + 1, z].join()),
        front: !blocks.has([x, y, z + 1].join()),
        right: !blocks.has([x + 1, y, z].join()),
        depth: 0,
      };
    })
    .filter((block) => block.top || block.front || block.right);
  function render(progress: number) {
    const angle = garden ? 0.09 : 0.51 + progress * 0.37;
    const pitch = garden ? 0.44 : 0.38 + 0.13 * progress;
    const sin = Math.sin(angle),
      cos = Math.cos(angle),
      rise = Math.sin(pitch),
      down = Math.cos(pitch);
    const size = garden
      ? Math.min(37, ctx.canvas.width / (2 * half + 2))
      : 40 + progress * 3;
    const center = ctx.canvas.height * (garden ? 0.745 : 0.65);
    const project = (x: number, y: number, z: number): Point => {
      const depth = x * sin + z * cos;
      return [
        ctx.canvas.width / 2 + (x * cos - z * sin) * size,
        center + (depth * rise - y * down) * size,
        depth * down + y * rise,
      ];
    };
    ctx.resetTransform();
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    for (const block of items)
      block.depth = (block.x * sin + block.z * cos) * down + block.y * rise;
    items.sort((a, b) => a.depth - b.depth);
    for (const { x, y, z, kind, top, front, right, flower } of items) {
      const h = y;
      const l = x - 0.503,
        r = x + 0.503,
        f = z + 0.503,
        b = z - 0.503;
      const side = kind === "sod" ? "grass" : kind;
      const a = project(l, h, f),
        corner = project(r, h, f),
        far = project(r, h, b);
      if (front)
        plane(
          ctx,
          frontTiles[side],
          a,
          corner,
          project(l, h - 1.005, f),
          0,
          0,
          16,
          16,
        );
      if (right)
        plane(
          ctx,
          rightTiles[side],
          corner,
          far,
          project(r, h - 1.005, f),
          0,
          0,
          16,
          16,
        );
      if (top) plane(ctx, tiles[kind], project(l, h, b), far, a, 0, 0, 16, 16);
      if (top && flower !== undefined) {
        const img = images[flower];
        if (!img.naturalWidth) continue;
        const [u, v] = project(x, h, z);
        const height = size * (flower >= 8 ? 1.46 : 0.78);
        const width = (height * img.naturalWidth) / img.naturalHeight;
        ctx.resetTransform();
        ctx.drawImage(img, u - width / 2, v - height, width, height);
      }
    }
    ctx.resetTransform();
    return ctx.canvas;
  }
  return render;
}
