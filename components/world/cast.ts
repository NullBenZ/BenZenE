import * as T from "three";
import type { Studio } from "./studio";
import { settings } from "./path";
import { phase } from "../story/portrait";

export function cast(s: Studio) {
  const black = "#1c2031",
    white = "#fff4db",
    brown = "#b96544",
    skin = "#de9161";
  function part(
    parent: T.Group,
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    drawing: (
      paint: (d: string, f?: string, l?: number, stroke?: string) => void,
    ) => void,
  ) {
    const c = s.canvas(512, 512);
    c.scale(5.12, 5.12);
    c.lineCap = "round";
    c.lineJoin = "round";
    drawing((d, f, l = 1.4, stroke = black) => {
      const path = new Path2D(d);
      if (f) {
        c.fillStyle = f;
        c.fill(path);
      }
      if (l) {
        c.lineWidth = l;
        c.strokeStyle = stroke;
        c.stroke(path);
      }
    });
    const obj = s.sheet(
      w,
      h,
      [x, y, z],
      [0, 0, 0],
      new T.CanvasTexture(c.canvas),
      true,
    );
    parent.add(obj);
    return obj;
  }
  const person = new T.Group(),
    head = new T.Group(),
    cat = new T.Group(),
    face = new T.Group();
  s.scene.add(person, cat);
  person.add(head);
  cat.add(face);
  part(person, 1.19, 1.43, 0, 0.42, 0, (p) => {
    p(
      "M21 99L16 64L4 60Q9 29 18 24L44 16L69 18L87 27L98 56L79 63L76 98Z",
      "#292938",
    );
    p(
      "M18 26L33 19L47 25L23 33L11 54L7 51Z M73 25L88 31L93 48L85 41Z",
      "#464355",
      0,
    );
    p(
      "M21 42L29 63L42 70L31 59Z M79 39L67 64L77 53Z M22 76L50 71L72 81Z",
      black,
    );
    p("M40 8L59 8L63 23Q48 36 38 20Z", brown);
    p(
      "M29 15Q22 26 38 31L61 35Q82 33 70 16L63 18Q70 28 59 28L40 25L36 15Z",
      black,
    );
    p(
      "M26 19Q41 13 43 29Q43 37 32 36Q24 32 26 19M59 24Q71 16 76 26Q77 36 67 39Q57 36 59 24",
      "#596078",
    );
    p("M32 23L37 30M66 27L70 32", undefined, 2, "#ef9c62");
  });
  head.position.set(-0.041, 1.04, 0.025);
  part(head, 0.85, 0.9, 0, 0, 0, (p) => {
    p("M24 43Q19 59 28 76L39 91Q45 96 58 89L76 73L82 48Q73 14 42 16Z", skin);
    p(
      "M25 38L29 57L42 51L53 63L60 52L68 59L70 71L53 91L77 74L84 49L59 24Z",
      brown,
      0,
    );
    p("M73 55Q89 45 84 62Q78 74 73 69", skin);
    p("M76 62Q79 53 81 58M38 62L35 70L39 71M39 78Q46 80 52 76", undefined, 1.1);
    p(
      "M27 58Q34 55 39 59L38 62L30 62Z M48 60Q57 56 64 58L61 63L50 64Z",
      white,
      0.7,
    );
    p("M29 57L34 57L34 62L30 62Z M51 59L56 59L56 64L52 64Z", black);
    p("M26 55L38 53M48 54Q55 51 64 54", undefined, 2);
    p(
      "M23 64L20 51L10 54L14 42L5 40Q13 38 15 28L8 28Q17 25 22 15L20 9L31 12Q37 4 49 8L57 3L58 10Q76 4 80 21L92 20L86 27Q98 38 87 53L94 56L82 55L76 62L73 49L69 58L62 40Q61 50 47 59L50 44L36 57L38 42L24 54Z",
      "#191a28",
    );
    p(
      "M14 34L29 19L38 18L30 26L50 16L65 17L58 21L77 26L62 25L52 31L54 26L37 35L41 28L22 36L27 30Z",
      "#373649",
      0,
    );
    p(
      "M14 22Q22 13 34 14M42 8Q59 8 68 15M74 18Q86 24 88 36",
      undefined,
      1.5,
      "#f0ae69",
    );
    p("M57 68L55 72M60 68L58 72M63 68L61 72", undefined, 0.81, brown);
  });
  const lids = part(head, 0.85, 0.9, 0, 0, 0.007, (p) => {
    p("M26 56H41V65H26Z M47 56H65V66H47Z", skin, 0);
    p("M28 60L38 61M49 62L63 60");
  });
  const arm = part(person, 1.21, 0.79, 0, 0.58, 0.07, (p) => {
    p("M7 61Q9 48 18 39L25 16L23 10L29 3L36 18L31 26L29 61Q20 87 7 76Z", skin);
    p("M13 74L26 46L31 30L28 64L20 77Z", brown, 0);
    p("M79 47L92 38L95 63Q94 73 84 75L41 79L32 75L38 68L48 67L75 60Z", skin);
    p("M40 70L34 75M44 73L39 77M81 60L87 62", undefined, 1);
  });
  const tail = part(cat, 1.03, 0.7, 0.32, 0.302, -0.016, (p) => {
    p(
      "M17 79Q46 91 65 73C85 53 58 30 75 17C91 9 92 24 87 28C80 36 98 68 78 82Q57 101 20 96Z",
      black,
    );
    p("M69 34Q68 12 82 15Q94 19 86 28L84 36Z", white, 0);
  });
  part(cat, 0.66, 0.75, 0, 0.36, 0, (p) => {
    p(
      "M23 95Q18 74 25 52L16 42L28 11Q57 15 63 38Q87 58 83 81Q81 95 69 96Z",
      black,
    );
    p("M23 38L50 26L43 45L51 43L39 69L40 93L28 92L29 64L21 53Z", white, 0);
    p(
      "M30 91Q14 87 14 97L36 97M43 90Q32 90 31 97L52 97M69 91Q50 87 48 97L69 97",
      white,
      1.2,
    );
    p("M54 49Q80 56 75 78L68 68L60 71Z", "#36384b", 0);
    p("M22 39L55 41L54 45L23 43Z", "#e9604b", 0.5);
    p("M31 44Q37 45 34 52Q27 54 27 48Z", "#fbb642", 1);
  });
  face.position.set(-0.09, 0.686, 0.034);
  const ears = part(face, 0.58, 0.54, 0, 0, -0.01, (p) => {
    p("M13 51L6 6Q21 8 38 27L63 25L89 3L84 48Z", black);
    p("M12 15L26 28L17 37Z M68 29L84 13L79 36Z", "#e79786", 0);
  });
  part(face, 0.58, 0.54, 0, 0, 0, (p) => {
    p(
      "M13 34Q47 6 83 31L92 57L86 56L92 65Q79 84 48 86Q18 86 7 65L12 60L6 60Z",
      black,
    );
    p("M39 34Q37 59 18 67Q36 92 68 78Q45 62 39 34Z", white, 0);
    p("M33 61L41 61L37 65Z", "#e78376", 0.9);
    p(
      "M37 65Q33 71 29 67M37 65Q40 70 44 67M24 64L1 59M26 68L3 71M56 65L96 59M55 69L98 74",
      undefined,
      0.9,
    );
  });
  const eyes = part(face, 0.58, 0.54, 0, 0, 0.012, (p) => {
    for (const x of [23, 58]) {
      p(
        "M" + (x - 8) + " 48q8 -11 16 -3q3 14 -9 13q-7 -1 -7 -10",
        "#ffc655",
        0.7,
      );
      p("M" + (x - 4) + " 43q6 2 2 13q-5 -1 -2 -13", black, 0);
      p("M" + (x - 5) + " 45h2v2h-2", white, 0);
    }
  });
  const sleeping = part(face, 0.58, 0.54, 0, 0, 0.013, (p) =>
    p("M16 51Q22 56 30 51M50 51Q58 56 66 51", undefined, 2, white),
  );
  const paw = part(cat, 0.31, 0.4, -0.137, 0.275, 0.053, (p) => {
    p("M27 9L64 10L65 85Q43 105 23 82Z", black);
    p("M23 72Q44 62 65 75L65 85Q44 105 23 82Z", white);
  });
  let tap = -10;
  return {
    person,
    cat,
    react(t: number) {
      if (t - tap > settings.catCooldown) tap = t;
    },
    animate(night: boolean, t: number, p: number) {
      const breath = settings.breath * Math.sin(t * 1.88);
      person.position.set(
        ...((night
          ? [1.53, 0.616, 3.04]
          : [
              -2.47 + 1.14 * phase(p, 0.33, 0.78),
              0.81,
              1.25 - 1.23 * phase(p, 0.33, 0.82),
            ]) as [number, number, number]),
      );
      person.rotation.y = night ? -0.52 : Math.PI - 0.23;
      head.position.y = 1.04 + breath;
      head.rotation.z = 0.095 + 0.024 * Math.sin(t * 0.82);
      arm.position.y = night ? 0.52 : 0.58;
      lids.visible = t % 4.7 > 4.55;
      const rest = phase(p, 3.14, 3.53);
      cat.position.set(
        1.15 + rest * (night ? -0.14 : 0.24),
        1.27,
        -0.01 - (night ? 0 : rest * 3.66),
      );
      if (!night) cat.position.y -= rest * 0.81;
      cat.rotation.y = 0;
      tail.rotation.z = 0.16 * Math.sin(t * 1.3);
      const reaction = Math.max(0, 1 - (t - tap) * 1.88);
      ears.rotation.z = 0.04 * Math.sin(t * 3) + reaction * 0.15;
      face.position.y = 0.686 + breath - rest * 0.26;
      face.rotation.z = 0.08 * Math.sin(t * 0.7) + rest * 0.23;
      eyes.visible = t % 5.4 < 5.21 && rest < 0.6;
      sleeping.visible = !eyes.visible;
      const lift = Math.max(
        reaction,
        night ? 0 : Math.max(0, Math.sin(t * 0.94)) ** 18,
      );
      paw.rotation.z = -lift * 1.3;
      paw.position.y = 0.275 + lift * settings.paw;
      person.traverse((o) => {
        if (o instanceof T.Mesh)
          o.material.color.set(night ? 0xffd4b6 : 0xffffff);
      });
    },
  };
}
