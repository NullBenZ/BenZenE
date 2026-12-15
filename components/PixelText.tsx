// Original 5x7 bitmap lettering. Unknown characters fall back to the site mono.
const letters: Record<string, number[]> = {
  C: [14, 17, 16, 16, 16, 17, 14],
  G: [14, 17, 16, 23, 17, 17, 14],
  H: [17, 17, 17, 31, 17, 17, 17],
  J: [7, 2, 2, 2, 2, 18, 12],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 25, 25, 21, 19, 19, 17],
  P: [30, 17, 17, 30, 16, 16, 16],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
  a: [0, 0, 14, 1, 15, 17, 15],
  c: [0, 0, 15, 16, 16, 16, 15],
  e: [0, 0, 14, 17, 31, 16, 15],
  f: [6, 9, 8, 30, 8, 8, 8],
  g: [0, 15, 17, 17, 15, 1, 14],
  h: [16, 16, 30, 17, 17, 17, 17],
  i: [4, 0, 4, 4, 4, 4, 4],
  k: [16, 16, 18, 20, 24, 20, 18],
  n: [0, 0, 30, 17, 17, 17, 17],
  o: [0, 0, 14, 17, 17, 17, 14],
  p: [0, 0, 30, 17, 30, 16, 16],
  r: [0, 0, 22, 25, 16, 16, 16],
  s: [0, 0, 15, 16, 14, 1, 30],
  t: [8, 8, 30, 8, 8, 9, 6],
  u: [0, 0, 17, 17, 17, 17, 15],
  v: [0, 0, 17, 17, 17, 10, 4],
  w: [0, 0, 17, 17, 21, 21, 10],
  x: [0, 0, 17, 10, 4, 10, 17],
  y: [0, 0, 17, 17, 15, 1, 14],
  "+": [0, 4, 4, 31, 4, 4, 0],
};

export function PixelText({ text }: { text: string }) {
  if ([...text].some((c) => !letters[c])) return text;
  let left = 0,
    path = "";
  for (const c of text) {
    letters[c].forEach((row, y) => {
      for (let x = 0; x < 5; x++)
        if (row & (16 >> x))
          path += `M${left + x - (c === "i" ? 2 : 0)} ${y}h1v1h-1z`;
    });
    left += c === "i" ? 2 : 6;
  }
  return (
    <svg
      role="img"
      aria-label={text}
      width={left - 1}
      height="7"
      viewBox={`0 0 ${left - 1} 7`}
      shapeRendering="crispEdges"
    >
      <path fill="currentColor" d={path} />
    </svg>
  );
}
