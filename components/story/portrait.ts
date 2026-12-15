import { surface } from "./geometry";
import { randomSequence } from "./world";

export function phase(value: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

// Average the real RGBA pixels in a character cell. Transparent cells stay empty.
export function portrait(
  image: HTMLImageElement,
  island: HTMLCanvasElement,
  width: number,

  dark: boolean,
) {
  const cols = Math.max(1, Math.min(100, Math.round(width / 4.6)));
  const rows = Math.max(
    1,
    Math.round((cols * image.naturalHeight) / image.naturalWidth / 1.65),
  );
  const source = surface(cols, rows);
  source.imageSmoothingEnabled = true;
  source.imageSmoothingQuality = "high";
  source.drawImage(image, 0, 0, cols, rows);
  const pixels = source.getImageData(0, 0, cols, rows).data;
  const still = surface(cols * 10, rows * 16);
  const ramp = "..:;!+x%#@@";
  still.font = "bold 16px monospace";
  still.textBaseline = "top";
  const random = randomSequence(1986);
  const target = surface(108);
  target.drawImage(island, 0, 0, 108, 108);
  const map = target.getImageData(0, 0, 108, 108).data;
  const destinations = [];
  for (let i = 0; i < map.length; i += 4) {
    if (map[i + 3] > 100)
      destinations.push({
        x: (((i / 4) % 108) + 0.5) / 108 - 0.5,
        y: (Math.floor(i / 432) + 0.5) / 108 - 0.5,
        color: `rgb(${map[i]},${map[i + 1]},${map[i + 2]})`,
      });
  }
  // One stable mapping in both directions, independent of the flower RNG.
  for (let i = destinations.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [destinations[i], destinations[j]] = [destinations[j], destinations[i]];
  }
  const cells = [];
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      if (pixels[i + 3] < 96) continue;
      const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
      const light = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
      const tone = dark ? light : 1 - light;
      const glyph = ramp[Math.round(tone * (ramp.length - 1))];
      const color =
        r - g > 72
          ? dark
            ? "#ff947c"
            : "#b14330"
          : dark
            ? "#e5e7ed"
            : "#171717";
      still.fillStyle = color;
      still.globalAlpha = 0.36 + tone * 0.64;
      still.fillText(glyph, x * 10, y * 16);
      // A curling path keeps the loose marks connected to the portrait.
      const drift = random() - 0.5;
      const vertical = random() - 0.5;
      cells.push({
        x,
        y,
        dx: 0.22 * Math.sin(vertical * 7) + drift * (0.17 + random() * 0.46),
        dy: vertical,
        lag: random(),
        to: destinations[cells.length % destinations.length],
      });
    }
  return { cells, still: still.canvas, cols, rows };
}
