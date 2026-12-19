import { phase } from "../story/portrait";
import * as T from "three";
import type { Studio } from "./studio";

export function cast(s: Studio) {
  function cel(name: string, count: number, w: number, h: number) {
    const map = s.pixel(name);
    map.repeat.x = 1 / count;
    const mesh = s.sheet(w, h, [0, 0, 0], [0, 0, 0], map, true);
    return { mesh, frame: (index: number) => (map.offset.x = index / count) };
  }
  const kitten = cel("cat", 14, 0.94, 0.893);
  const cat = kitten.mesh;
  const c = s.canvas(48, 12);
  c.fillStyle = "#211f3988";
  c.beginPath();
  c.ellipse(24, 6, 23, 5, 0, 0, 7);
  c.fill();
  const shadow = s.sheet(
    1,
    0.32,
    [0, 0, 0],
    [-Math.PI / 2, 0, 0],
    new T.CanvasTexture(c.canvas),
    true,
  );
  let glance = -10,
    pet = -10,
    pressure = 0;
  return {
    cat,
    react(t: number, distance = 0) {
      glance = t;
      if (distance) {
        pressure = Math.min(1, (t - pet > 1 ? 0 : pressure) + distance / 68);
        pet = t;
      }
    },
    animate(night: boolean, t: number, p: number) {
      const outside = !night && p > 2;
      cat.position.set(
        outside ? 1.36 : 1.1,
        (outside ? 0.46 : 1.27) + 0.399,
        outside ? -3.52 : 0.06,
      );
      shadow.position.copy(cat.position);
      shadow.position.y -= 0.395;
      cat.rotation.y = outside ? -0.24 : -0.09;
      cat.visible = shadow.visible = p < 1.69 || p > 4.38;

      const cycle = t % 39,
        breath = +(t % 4.2 < 1.6),
        blink = t % 6.23 < 0.21 || t % 13.7 < 0.19;
      const touch = pressure * (1 - phase(t - pet, 1.25, 3));
      let frame = breath;
      // Follow the offshore gull briefly. Ease into sleep through the lowered pose.
      if (p > 2 || cycle > 30) frame = 10 + breath;
      else if (cycle > 29) frame = 9;
      else if (t % 24 > 5.6 && t % 24 < 7.5) frame = 12;
      else if (cycle > 24 && cycle < 26)
        frame = 8 + Number(cycle > 24.5 && cycle < 25.5);
      else if (cycle > 15 && cycle < 18) frame = 6 + (Math.floor(t * 4) % 2);
      else if (cycle > 8 && cycle < 11) frame = 12;
      else if (t % 8.4 < 0.28) frame = 13;
      else if (blink) frame = 3;
      else if (t % 6.23 < 0.36) frame = 4;
      if (t - glance < 2.8 || touch > 0.05)
        frame = touch > 0.65 ? 5 : touch > 0.19 ? 4 : 2;
      kitten.frame(frame);
      cat.material.color.set(night ? 0xbdc8f7 : 0xffffff);
    },
  };
}
