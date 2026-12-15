export type Point = [number, number, number];
export type Context = CanvasRenderingContext2D;

export function surface(width: number, height = width) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D unavailable");
  ctx.imageSmoothingEnabled = false;
  return ctx;
}

// Project the upper left, upper right and lower left of a textured plane.
export function plane(
  ctx: Context,
  image: CanvasImageSource,
  a: Point,
  b: Point,
  c: Point,
  u: number,
  v: number,
  w: number,
  h: number,
  shade = 0,
) {
  ctx.setTransform(
    (b[0] - a[0]) / w,
    (b[1] - a[1]) / w,
    (c[0] - a[0]) / h,
    (c[1] - a[1]) / h,
    a[0],
    a[1],
  );
  ctx.drawImage(image, u, v, w, h, 0, 0, w, h);
  if (shade) {
    ctx.fillStyle = `rgba(0,0,0,${shade})`;
    ctx.fillRect(0, 0, w, h);
  }
}
