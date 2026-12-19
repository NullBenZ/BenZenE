import { settings } from "./path";
import * as T from "three";
import type { Studio } from "./studio";
export function wind(t: number, x: number) {
  return (
    0.53 * Math.sin(t * 1.37 + x) +
    0.26 * Math.cos(t * 2.71 - x) +
    Math.max(0, Math.sin(0.43 * t + x * 0.07)) ** 5 * Math.sin(4 * t + x)
  );
}
export function hills(s: Studio) {
  const { canvas, scene } = s;
  function print(name: string) {
    return [s.pixel(name + "0"), s.pixel(name + "1")];
  }
  function ring(name: string, r: number, w: number, h: number, y: number) {
    const maps = print(name),
      mesh = new T.Mesh(
        new T.CylinderGeometry(r, r, (r * 2 * Math.PI * h) / w, 96, 1, true),
        new T.MeshBasicMaterial({
          map: maps[0],
          side: T.BackSide,
          alphaTest: 0.5,
        }),
      );
    mesh.position.y = y;
    scene.add(mesh);
    return { maps, mesh };
  }
  const air = ring("air", 55, 3072, 768, 2.5);
  const sea = ring("sea", 23, 3072, 320, 1.7 - (160 * 23 * Math.PI * 2) / 3072);
  const tide = { value: 0 };
  // Perturb only the water and the wet sand. Keep the horizon exactly level.
  sea.mesh.material.onBeforeCompile = (shader) => {
    shader.uniforms.tide = tide;
    shader.fragmentShader =
      "uniform float tide;\n" +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `
      vec2 p=vMapUv;
      float row=floor((1.-p.y)*320.);
      float u=p.x*3072.;
      float coast=smoothstep(50.,88.,row)*(1.-smoothstep(105.,127.,row));
      p.y+=floor(coast*(3.*sin(tide+u*.032)+1.5*sin(tide*1.67+u*.073))+.5)/320.;
      p.x+=floor((1.-smoothstep(62.,83.,row))*4.*sin(tide*.87+row*.74))/3072.;
      diffuseColor*=texture2D(map,p);
    `,
      );
  };
  for (const texture of sea.maps) texture.wrapS = T.RepeatWrapping;
  const foam = canvas(2048, 34);
  foam.font = "bold 11px monospace";
  foam.fillStyle = "#fffbe5";
  for (let i = 0; i < 292; i++) {
    if (i % 9 === 0 || i % 13 === 0) continue;
    const x = i * 7;
    foam.fillText(
      "~.:-=^.:~"[i % 9],
      x,
      20 + Math.round(5 * Math.sin(x * 0.048) + 3 * Math.cos(x * 0.091)),
    );
  }
  const ribbon = new T.Mesh(
    new T.CylinderGeometry(22.87, 22.87, 2.39, 96, 1, true),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(foam.canvas),
      side: T.BackSide,
      transparent: true,
      opacity: 0.86,
    }),
  );
  scene.add(ribbon);
  const ship = s.sheet(
    1.69,
    1.39,
    [0, 0, -21],
    [0, 0, 0],
    s.pixel("cutter"),
    true,
  );
  const layers = [air, sea];
  const disc = canvas(38, 38);
  disc.fillStyle = "#ffdc87";
  for (let i = 1; i < 37; i++) {
    const w = Math.round(Math.sqrt(324 - (i - 18.5) ** 2));
    disc.fillRect(19 - w, i, w * 2, 1);
  }
  const sun = s.sheet(
    5,
    5,
    [-18, 16, -43],
    [0, 0, 0],
    new T.CanvasTexture(disc.canvas),
    true,
  );
  sun.material.map!.magFilter = T.NearestFilter;
  const sky = print("cloud");
  const clouds = Array.from({ length: 16 }, (_, i) => {
    const angle = (i * Math.PI) / 8,
      r = i % 2 ? 27 : 36,
      w = 9 + ((i * 7) % 6);
    const mesh = s.sheet(w, w * 0.355, [0, 0, 0], [0, -angle, 0], sky[0], true);
    return { mesh, angle, r };
  });
  const flock = canvas(512, 144);
  flock.strokeStyle = "#36485d";
  flock.lineWidth = 4;
  flock.stroke(
    new Path2D(
      "M8 65Q29 57 45 74Q51 55 75 50 M110 96Q130 97 142 111Q152 89 171 88 M221 36Q250 34 263 45Q269 27 295 24 M382 101Q401 94 409 110Q420 92 444 91",
    ),
  );
  const birds = s.sheet(
    3.1,
    0.9,
    [-6, 6, -15],
    [0, 0, 0],
    new T.CanvasTexture(flock.canvas),
    true,
  );
  const bubbles = Array.from({ length: settings.bubbles }, (_, i) => {
    const c = canvas(128, 128);
    const g = c.createLinearGradient(0, 0, 85, 118);
    for (const [t, col] of ["#fff", "#aff4ff", "#efabdf", "#fffbd2"].entries())
      g.addColorStop(t / 3, col);
    c.strokeStyle = g;
    c.lineWidth = 5;
    c.beginPath();
    c.arc(64, 64, 58, 0, 7);
    c.fillStyle = "#a1dbff33";
    c.fill();
    c.stroke();
    c.lineWidth = 8;
    c.lineCap = "round";
    c.beginPath();
    c.arc(64, 64, 49, 3.63, 4.17);
    c.stroke();
    c.fillStyle = "#ffffffa0";
    c.fillRect(44, 14, 6, 6);
    const m = s.sheet(
      0.18 + (i % 4) * 0.035,
      0.18 + (i % 4) * 0.035,
      [0, 0, 0],
      [0, 0, 0],
      new T.CanvasTexture(c.canvas),
      true,
    );
    return m;
  });
  const loose = Array.from({ length: 4 }, () =>
    s.sheet(0.16, 0.18, [0, 0, 0], [0, 0, 0], s.pixel("leaf"), true),
  );
  const popped = bubbles.map(() => -100);

  function hit(ray: T.Raycaster, t: number) {
    for (const [i, m] of bubbles.entries())
      if (m.visible && ray.intersectObject(m).length && t - popped[i] > 3) {
        popped[i] = t;
        return true;
      }
    return false;
  }
  function animate(night: boolean, time: number, p: number) {
    tide.value = Math.floor(time * 12) / 12;
    const visible = p < 1.74 || p > 4.25;
    for (const { mesh, maps } of layers) {
      mesh.visible = visible;
      mesh.material.map = maps[+night];
    }
    ship.visible = ribbon.visible = visible;
    ribbon.position.y = -2.05 + 0.12 * Math.sin(time);
    ribbon.rotation.y = 0.012 * Math.sin(time * 0.58);
    ribbon.material.color.set(night ? 0x89aedb : 0xffffff);
    ship.position.set(
      -8.65 + 1.7 * Math.sin(time * 0.046),
      2.01 + 0.046 * Math.sin(time * 1.8),
      -21,
    );
    ship.rotation.z = 0.045 * Math.sin(time * 1.12);
    ship.material.color.set(night ? 0x9481b1 : 0xffffff);
    sun.visible = visible;
    sun.material.color.set(night ? 0xffddba : 0xffffff);
    clouds.forEach(({ mesh, angle, r }, i) => {
      mesh.visible = visible;
      if (!visible) return;
      const theta = angle + time * (i % 2 ? 0.0032 : 0.0014);
      mesh.position.set(
        r * Math.sin(theta),
        8.1 + ((i * 7) % 9),
        -r * Math.cos(theta),
      );
      mesh.rotation.y = -theta;
      mesh.material.map = sky[+night];
    });
    loose.forEach((m, i) => {
      const age = (time + i * 6.3) % 25;
      m.visible = visible && age < 5.3;
      m.position.set(
        (i % 2 ? 1 : -1) * (2.1 - age * 0.49) + 0.14 * wind(time, i),
        2.99 - age * 0.52,
        -5.4,
      );
      m.rotation.z = age * 2 + i;
      m.rotation.y = age * 3;
      m.material.color.set(night ? 0x808dbb : 0xffffff);
    });
    birds.visible = visible && time % 24 < 14;
    birds.position.set(
      -12 + (time % 24) * 1.74,
      6.4 + 0.54 * Math.sin(0.85 * time),
      -15,
    );
    birds.scale.y = 0.92 + 0.32 * Math.sin(Math.floor(time * 10) * 1.5);
    bubbles.forEach((m, i) => {
      const age = time - popped[i],
        y = (i * 2.8 + time * 0.19 + 0.83) % 8;
      m.visible = visible && y < 4.9 && (age < 0.45 || age > 6);
      m.position.set(
        (i % 2 ? 1 : -1) * (1.58 + i * 0.16) + 0.15 * wind(time * 0.53, i),
        0.8 + y,
        -0.7 - i * 0.57,
      );
      m.scale.setScalar(age < 0.45 ? 1 + Math.floor(age * 18) * 0.16 : 1);
      m.material.opacity = age < 0.45 ? 1 - age / 0.45 : 0.87;
    });
  }
  return { hit, animate };
}
