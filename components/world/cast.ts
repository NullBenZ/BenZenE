import * as T from "three";
import { settings } from "./path";
import type { Studio } from "./studio";
import { phase } from "../story/portrait";

// Re-ink the contours in pose space. Nothing rotates about a cut-out shoulder
// or wrist. Feet, elbow and fingertips stay at fixed paper coordinates.
const ink = "#181b2c",
  fur = "#26293c",
  ivory = "#fff2d9";
function nib(c: CanvasRenderingContext2D) {
  c.lineJoin = "round";
  c.lineCap = "round";
  return (d: string, fill?: string, w = 1.6, color = ink) => {
    const path = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(path);
    }
    if (w) {
      c.lineWidth = w;
      c.strokeStyle = color;
      c.stroke(path);
    }
  };
}
function interval(min: number, spread: number, length: number) {
  let start = min * 0.35 + Math.random() * spread;
  return (t: number) => {
    if (t > start + length) start = t + min + Math.random() * spread;
    const u = phase(t, start, start + length);
    return Math.sin(Math.PI * u) ** 2;
  };
}
function catArt(c: CanvasRenderingContext2D) {
  const draw = nib(c),
    blink = interval(2.7, 4, 0.68),
    earL = interval(3, 7, 0.48),
    earR = interval(5, 6, 0.66),
    watch = interval(4, 5, 4),
    flick = interval(2, 4, 2.8);
  let tap = -100;
  function paint(t: number, rest: number, night: boolean) {
    const u = t - tap,
      interest = phase(u, 0, 0.26) * (1 - phase(u, 0.63, 1.58));
    const attention = watch(t) * (1 - interest),
      sleep = rest * (1 - interest * 0.42);
    const breath = Math.sin(t * 1.96 + 0.24 * Math.sin(t * 0.57));
    const y = 86 + sleep * 48 + attention * 4 - interest * 6 - breath * 1.2;
    // A cubic spine with a white brush tip. The impulse travels down the spine.
    const sweep = (lag: number) =>
      Math.sin(t * 1.12 - lag) * 4 +
      Math.sin((t - lag) * 3) * 15 * flick(t) +
      12 * phase(u, lag, lag + 0.3) * (1 - phase(u, lag + 0.35, lag + 1));
    const x = 203 + sweep(0.51) - sleep * 22,
      tip = 93 + sweep(0.69) + sleep * 69;
    const tail =
      "M110 171 C154 " +
      (180 + sweep(0) * 0.36) +
      " " +
      (207 + sweep(0.23)) +
      " 175 " +
      x +
      " " +
      tip;
    draw(tail, undefined, 19);
    draw(tail, undefined, 14, fur);
    draw("M" + x + " " + tip + "l.3 4", undefined, 14, ivory);
    draw("M125 165Q173 174 185 156", undefined, 1, "#57546a");
    draw(
      `M47 170 Q50 141 56 ${y - 21} L102 ${y - 18} C121 ${y - 12} ${146 + sleep * 22} ${y + 7} ${148 + sleep * 14} 150 Q151 183 124 183 H64 Z`,
      fur,
      2.3,
    );
    draw(
      `M111 ${y - 8}Q147 ${y + 10} 143 154L136 142L136 149Q129 132 106 130L119 128Z`,
      "#41425b",
      0,
    );
    draw(
      "M123 140Q103 138 102 163L109 172M122 140l6 2M96 162l-2 9",
      undefined,
      1.3,
      "#101525",
    );
    // bib, forelegs, grounded paws
    draw(
      `M50 ${y - 10} L95 ${y + 2} Q96 ${y + 18} 85 147 L83 143 L75 176 L58 175 L55 147 L51 151 Z`,
      ivory,
      0,
    );
    draw("M68 147L64 175 M85 146L85 176", undefined, 1.5);
    draw(
      "M59 182Q30 185 39 175Q43 170 58 172L64 176Q68 170 81 172L90 181Q111 167 124 177L125 182Z",
      ivory,
      2,
    );
    draw(
      "M47 182l2-5M57 182l1-4M64 176l-1 6M72 182l1-5M80 182l1-4M100 182l2-4",
    );
    draw(
      `M50 ${y + 9}Q72 ${y + 17} 103 ${y}L100 ${y + 7}Q76 ${y + 23} 51 ${y + 15}Z`,
      "#bf5944",
      1,
    );
    c.save();
    c.translate(69 + interest * 5 - attention * 4 - sleep * 9, y - 21);
    c.rotate(-0.055 + 0.1 * attention + 0.18 * interest - 0.21 * sleep);
    const l = earL(t) * 9 + interest * 3,
      r = earR(t) * 10 - interest * 2;
    draw(
      `M-38 -9 Q-45 -33 ${-44 - l} ${-52 + l} Q-35 -54 -14 -32 Q-6 -37 11 -34 L14 -36 L17 -34 Q31 -51 ${43 + r} ${-53 + r} Q46 -42 40 -12 Q47 2 44 12 L48 16 L43 16 Q39 36 8 40 Q-25 44 -40 24 L-47 21 L-42 18 Q-49 10 -38 -9Z`,
      fur,
      2.2,
    );
    draw(
      `M-36 -17L${-40 - l} ${-44 + l}L-20 -31L-29 -28L-26 -27Z M22 -30L${39 + r} ${-45 + r}L35 -17L30 -21L31 -25Z`,
      "#d99184",
      1,
    );
    draw(
      "M-31 -21Q-4 -44 22 -24L13 -26L17 -23L-4 -26L-17 -22L-13 -27Z",
      "#4d4a61",
      0,
    );
    draw(
      "M-41 -48L-37 -23 M-28 -30L-20 -33 M8 -32L16 -31",
      undefined,
      1.4,
      night ? "#99b8d9" : "#f9cb91",
    );
    c.translate(-6 + interest * 7 - attention * 4, -interest * 3);
    draw(
      "M-2 -16C-7 1 -13 14 -32 19L-26 21L-29 23Q-17 37 6 38Q26 36 32 27Q8 19 -2 -16Z",
      ivory,
      0,
    );
    const shut = Math.max(sleep, blink(t));
    for (const a of [-19, 20]) {
      c.save();
      c.translate(a, 4);
      if (shut < 0.88) {
        const h = 9 * (1 - shut);
        draw(
          `M-10 0Q-5 ${-h * 1.9} 10 -2 Q7 ${h * 1.9} -6 ${h * 0.74}Z`,
          "#ebbb69",
          1.7,
        );
        c.save();
        c.clip(
          new Path2D(
            `M-10 0Q-5 ${-h * 1.9} 10 -2 Q7 ${h * 1.9} -6 ${h * 0.74}Z`,
          ),
        );
        c.translate(-3 + interest * 4 - attention * 2, 0);
        draw(
          night
            ? "M-6 -5Q0 -14 6 -5Q8 8 0 8Q-7 8 -6 -5"
            : "M0 -10Q6 0 0 8Q-5 0 0 -10",
          ink,
          0,
        );
        draw("M-1 -5h3v3h-3", ivory, 0);
        c.restore();
      } else draw("M-9 2Q-1 9 9 2", undefined, 2.3, ivory);
      c.restore();
    }
    draw("M-5 15Q0 13 5 15L0 20Z", "#d97f7b", 1);
    draw(
      "M0 20Q-3 25 -8 22 M0 20Q4 26 9 22 M-16 18L-53 12 M-16 22L-52 25 M-15 25L-42 35 M18 20L58 15M19 23L60 27M18 26L48 36",
      undefined,
      1.1,
    );
    c.restore();
  }
  return {
    paint,
    react(t: number) {
      if (t - tap > settings.catCooldown) tap = t;
    },
  };
}

function student(c: CanvasRenderingContext2D) {
  const d = nib(c),
    blink = interval(2.3, 4, 0.29),
    glance = interval(5, 5, 4.3);
  const skin = "#cf8259",
    shade = "#984e42",
    light = "#ffb775";
  return (t: number, night: boolean, pull: number) => {
    const look = glance(t),
      breath =
        Math.sin(1.38 * t + 0.33 * Math.sin(t * 0.72)) * settings.breath * 144;
    const rise = breath - 2.6 * look;
    // The desk pose sits three quarters away. Fabric bunches against the seat.
    if (night) {
      d("M186 228L185 354H145L135 246Z", ink);
      d(
        "M145 353H182L207 366L210 372H144Z M193 351H230L254 365Q265 376 244 376H193Z",
        "#c4c5bb",
      );

      d(
        "M48 213Q83 195 108 209L197 198Q233 197 237 224L231 356L192 356L181 252Q71 272 48 241Z",
        "#323651",
        2.4,
      );
      d("M202 289L225 275L221 337L196 344L221 346L231 225Z", ink, 0);
      d(
        "M128 241L193 220L184 232L217 218L194 242L223 234L216 268H197L182 249L134 254Z",
        ink,
        0,
      );
    }
    const b = night ? 231 : 277;
    d(
      `M40 ${b}L46 184L25 174 Q33 ${126 + rise} 65 ${118 + rise} L104 108 L154 ${115 + rise} Q189 ${119 + rise} 206 165L180 178L173 ${b - 3} Q140 ${b + 7} 40 ${b}Z`,
      "#343447",
      2.3,
    );
    d(
      "M35 161Q39 136 66 124L79 120L59 135L80 130L48 148L46 160Z M136 121L166 124L189 144L167 136Z",
      "#57556a",
      0,
    );
    d(
      "M63 147Q81 182 122 187L90 176L118 198L147 201L96 207L126 214L49 222L57 184L45 171Z M176 138L157 180L177 165L182 176L190 171Z",
      ink,
      0,
    );
    d(
      "M40 167l25 7M46 162L65 170 M133 202l16 -2 M154 172l12 -20",
      undefined,
      1,
    );
    c.save();
    c.translate(0, rise);
    d("M85 83L135 74L146 119L118 148L81 120Z", shade);
    d("M80 115Q110 143 147 110L154 119Q108 168 70 121Z", ink);
    d(
      "M60 117Q74 103 87 130L87 145Q66 158 56 138Z M135 127Q155 101 165 121L166 138Q154 158 138 148Z",
      "#575976",
      2,
    );
    d("M62 125l9 11M149 130l9 -8", undefined, 3, light);
    // Slight chin tuck. Eye direction changes before the hair settles.
    c.translate(101 + look * 2, 74 + look * 3);
    c.rotate((night ? -0.07 : 0.14) + look * 0.055);
    d(
      "M-51 -13Q-52 14 -40 30L-23 51Q-18 57 -6 51L29 35L44 6L26 -37L-37 -38Z",
      skin,
      2.1,
    );
    d(
      "M-49 -4L-43 11L-30 0L-22 12L-9 2L5 11L19 3L17 23L22 29L-13 53L31 33L42 0L21 -39Z",
      shade,
      0,
    );
    d("M31 10C47 -9 53 18 36 24L31 24", skin);
    d(
      "M35 14q9 -12 8 -3M36 19l4 -3 M-27 13L-32 24L-27 25 M-24 33Q-15 36 -8 31",
      undefined,
      1.35,
    );
    d("M-43 1l15 1 M-17 3Q-5 -3 8 -1", undefined, 2.8);
    const closed = blink(t);
    for (const x of [-37, -7]) {
      c.save();
      c.translate(x, 10);
      const w = x === -37 ? 7 : 11;
      if (closed < 0.8) {
        const h = (1 - closed) * 5;
        const eye = `M${-w} 0 Q-3 ${-h * 1.25} ${w} -2L${w - 3} ${h * 0.8}Q-1 ${h * 1.4} ${-w + 2} ${h * 0.75}Z`;
        d(eye, ivory, 1);
        c.save();
        c.clip(new Path2D(eye));
        c.translate(-3 + look * 6, look * 2);
        d("M-4 -4L4 -4Q5 8 0 6Q-5 6 -4 -4", ink, 0);
        d("M1 -2h2v2h-2", ivory, 0);
        c.restore();
        d(`M${-w} 0Q-3 ${-h * 1.25} ${w + 1} -2`, undefined, 2.1);
      } else d(`M${-w} 1Q0 5 ${w} 0`, undefined, 2);
      c.restore();
    }
    d(
      "M0 19l-3 4M4 19l-3 4 M8 18l-3 4M-39 19l-1 3 M-15 39l6 -1",
      undefined,
      0.85,
      shade,
    );
    const lock = Math.sin(t * 1.03) * 1.45 + look;
    d(
      `M-48 14L-58 -6L-66 -2Q-61 -8 -64 -16L-72 -12Q-74 -26 -57 -40Q-69 -40 -72 -34Q-69 -47 -51 -51L-58 -56Q-44 -68 -25 -63Q-10 -74 7 -61L17 -67L15 -58Q43 -59 49 -39L59 -40L55 -30Q71 -15 54 2L61 3Q53 8 50 20L54 28L39 34L37 24Q61 -8 34 9L30 14L24 -5L20 10L13 -18Q10 -6 -10 ${6 + lock}L-5 -10Q-14 1 -27 7L-23 -13L-45 6L-41 -6Z`,
      "#1b1b2b",
      2.4,
    );
    d(
      "M-64 -24Q-51 -46 -28 -45L-36 -39Q-14 -50 4 -46L-5 -42L24 -41L17 -38L44 -27L12 -31L18 -27L-2 -31L-21 -27L-17 -32L-42 -24L-36 -30Z",
      "#3d394d",
      0,
    );
    d(
      "M-62 -33Q-54 -54 -32 -53M-19 -61Q12 -68 26 -48 M37 -48Q57 -36 54 -17 M48 -31l5 5",
      undefined,
      1.9,
      night ? "#eba668" : "#e8b982",
    );
    d(
      "M-69 -17Q-80 -44 -49 -55 M-25 -63Q-18 -76 2 -66 M37 -50Q58 -54 60 -42 M53 -19Q68 -11 58 -1",
      undefined,
      1,
    );
    c.restore();
    c.restore();
    // One forearm supports the cheek. The other rests flat on wood.
    d(
      `M32 166L47 171 L${48 + look * 2} ${102 + rise}L40 ${87 + rise}Q36 ${78 + rise} 42 ${79 + rise}L48 ${89 + rise} L49 ${80 + rise}Q51 ${77 + rise} 53 ${85 + rise}L58 ${98 + rise}L64 ${102 + rise}L64 ${114 + rise}Q72 148 60 189Q54 203 29 198Q16 193 32 166Z`,
      skin,
      2,
    );
    d("M30 195L49 182L61 123L62 163L56 190L46 197Z", shade, 0);
    d("M44 86L52 99L57 104 M33 178l1 6 M36 181l1 4", undefined, 1.1, shade);
    if (night) {
      d("M159 161L188 150L199 164L160 177Z", "#292939");
      const u = pull;
      d(
        `M161 166L189 156L194 175L${226 - u * 26} ${170 + u * 39}Q${244 - u * 28} ${166 + u * 38} ${256 - u * 30} ${180 + u * 41}L${241 - u * 30} ${183 + u * 41}L${229 - u * 26} ${180 + u * 41}Q184 ${200 + u * 12} 169 189Z`,
        skin,
        2,
      );
      c.save();
      c.translate(-30 * u, 41 * u);
      d("M242 173l8 8M237 174l6 8", undefined, 1);
      c.restore();
    } else {
      d(
        "M178 173L199 166L205 186Q208 199 194 199L113 198L99 201L78 199Q77 193 89 191L101 184L116 185L176 181Z",
        skin,
        2,
      );
      d(
        "M83 198l12 -6 M92 199l10 -6M101 200l8 -6M175 181l10 3",
        undefined,
        1.2,
      );
      d("M116 194L196 189L183 196Z", shade, 0);
    }
  };
}
export function cast(s: Studio) {
  function cel(w: number, h: number, scale: number) {
    const c = s.canvas(w * 2, h * 2);
    c.scale(2, 2);
    const map = new T.CanvasTexture(c.canvas);
    const mesh = s.sheet(w * scale, h * scale, [0, 0, 0], [0, 0, 0], map, true);
    return {
      c,
      mesh,
      update(draw: () => void) {
        c.clearRect(0, 0, w, h);
        draw();
        map.needsUpdate = true;
      },
    };
  }
  const kitten = cel(228, 192, 0.0048),
    studentCel = cel(264, 380, 0.00645);
  const cat = kitten.mesh,
    person = studentCel.mesh,
    catPose = catArt(kitten.c),
    pose = student(studentCel.c);
  const shadowContext = s.canvas(128, 64);
  const g = shadowContext.createRadialGradient(64, 32, 0, 64, 32, 63);
  g.addColorStop(0, "#23172abb");
  g.addColorStop(1, "#27182b00");
  shadowContext.fillStyle = g;
  shadowContext.fillRect(0, 0, 128, 64);
  const shadow = s.sheet(
    1.26,
    0.49,
    [0, 0, 0],
    [-Math.PI / 2, 0, 0],
    new T.CanvasTexture(shadowContext.canvas),
    true,
  );
  let prevPull = -1,
    last = -1,
    wasCat = false,
    wasNight = false,
    wasAsleep = false,
    wasVisible = false;
  return {
    person,
    cat,
    react: catPose.react,
    animate(night: boolean, t: number, p: number, show: boolean) {
      const asleep = p > 2;
      const outside = !night && asleep;
      cat.position.set(
        outside ? 1.36 : 1.23,
        (outside ? 0.46 : 1.27) + 0.414,
        outside ? -3.52 : 0.06,
      );
      shadow.position.set(
        cat.position.x,
        cat.position.y - 0.409,
        cat.position.z,
      );
      cat.rotation.y = outside ? -0.24 : -0.09;
      cat.visible = shadow.visible = p < 1.71 || p > 3.3;
      // He leans into the opening only once the camera has passed the jamb.
      const lean = phase(p, 0.34, 0.75);
      person.visible =
        show && (night ? p < 1.86 || p > 3.12 : p > 0.33 && p < 1.55);
      if (night) person.position.set(1.58, 1.199, 3.015);
      else person.position.set(-2.92 + 1.66 * lean, 1.33, 0.37 - 0.55 * lean);
      person.rotation.y = night ? -0.73 : Math.PI - 0.12;
      const pull = phase(p, 1.4, 1.7);
      if (
        pull !== prevPull ||
        wasCat !== cat.visible ||
        Math.floor(t * 24) !== last ||
        night !== wasNight ||
        asleep !== wasAsleep ||
        wasVisible !== person.visible
      ) {
        if (cat.visible) kitten.update(() => catPose.paint(t, +asleep, night));
        if (person.visible) studentCel.update(() => pose(t, night, pull));
        prevPull = pull;
        wasCat = cat.visible;
        last = Math.floor(t * 24);
        wasNight = night;
        wasAsleep = asleep;
        wasVisible = person.visible;
      }
      person.material.color.set(night ? 0xffd8bd : 0xffffff);
      cat.material.color.set(night ? 0xc5cdec : 0xffffff);
    },
  };
}
