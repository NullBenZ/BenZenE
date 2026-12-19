import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Point } from "./path";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { settings, printSettings } from "./path";

export function studio(scene: T.Scene, redraw: () => void) {
  const ink = 0x242238;
  // The architecture is fixed, so shade the vertices once in both light
  // setups. Keep the creases in the original normals. No shadow maps.
  const print = {
    night: { value: 0 },
    lamp: { value: 1 },
    strength: { value: 0 },
    grain: { value: 0 },
    contrast: { value: 1 },
    levels: { value: 0 },
  };
  const pigment = new T.ShaderMaterial({
    uniforms: print,
    side: T.DoubleSide,
    vertexShader: `
      attribute vec3 sunlight;
      attribute vec3 lamplight;
      varying vec3 roomPosition;
      uniform float night;
      varying vec3 dye;
      void main(){
        roomPosition=position;
        dye=mix(sunlight,lamplight,night);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform float strength,grain,contrast,levels,night,lamp;
      varying vec3 roomPosition;
      varying vec3 dye;
      void main(){
        vec2 cell=floor(gl_FragCoord.xy);
        vec2 b=mod(cell,2.);
        float screen=(b.x*2.+b.y*3.-4.*b.x*b.y-1.5)*.25;
        float tooth=fract(52.982*fract(dot(cell,vec2(.06711,.005837))))-.5;
        vec3 lightVector=(roomPosition-vec3(3.05,1.48,3.04))*vec3(.93,1.2,.76);
        float falloff=1.-smoothstep(.14,2.28,dot(lightVector,lightVector));
        float pool=floor(falloff*10.+screen+.5)*.1;
        vec3 value=(dye-.45)*contrast+.45+vec3(.61,.34,.105)*lamp*night*pool;
        gl_FragColor=vec4(floor(value*levels+.5+strength*screen)/levels+tooth*grain,1.);
      }`,
  });
  const sun = new T.Vector3(-3, 6, -5).normalize(),
    normal = new T.Vector3();
  function illuminate(g: T.BufferGeometry, c: T.Color) {
    const { position, normal: n } = g.attributes;
    const day = new Float32Array(position.count * 3),
      night = new Float32Array(day.length);
    const base = c.clone().convertLinearToSRGB();
    for (let i = 0; i < position.count; i++) {
      normal.fromBufferAttribute(n, i);
      const x = position.getX(i),
        y = position.getY(i),
        z = position.getZ(i);
      const angle = normal.dot(sun);
      const light =
        (angle > 0.54
          ? 1.08
          : angle > 0.1
            ? 0.95
            : angle > -0.38
              ? 0.82
              : 0.69) * settings.day;
      const monitor =
        Math.max(
          0,
          1 - ((x - 2.86) ** 2 + (y - 1.68) ** 2 + (z - 2.03) ** 2) * 0.65,
        ) ** 2;
      const dim = light * settings.night;
      day[i * 3] = base.r * light + 0.04;
      day[i * 3 + 1] = base.g * light + 0.016;
      day[i * 3 + 2] = base.b * light * 0.95 + 0.03;
      night[i * 3] = base.r * (dim * 0.59 + monitor * 0.29) + 0.035;
      night[i * 3 + 1] = base.g * (dim * 0.74 + monitor * 0.51) + 0.043;
      night[i * 3 + 2] = base.b * (dim * 1.13 + monitor * 0.7) + 0.103;
    }
    g.deleteAttribute("normal");
    g.setAttribute("sunlight", new T.BufferAttribute(day, 3));
    g.setAttribute("lamplight", new T.BufferAttribute(night, 3));
  }
  const liner = new LineMaterial({
    color: ink,
    opacity: settings.ink,
    transparent: true,
  });
  function style(opts: typeof printSettings) {
    print.strength.value = opts.dither;
    print.grain.value = opts.grain;
    print.levels.value = opts.levels;
    print.contrast.value = opts.contrast;
    liner.linewidth = opts.width;
    outlines.children[0].visible = opts.width === 1;
    outlines.children[1].visible = opts.width !== 1;
  }
  const still = new T.Group(),
    outlines = new T.Group();
  scene.add(still, outlines);
  const edges: number[] = [],
    shades = new Map<number, T.MeshLambertMaterial>();
  function solid(
    g: T.BufferGeometry,
    c: number,
    p: Point,
    rot: Point = [0, 0, 0],
    outline = true,
  ) {
    let m = shades.get(c);
    if (!m) {
      m = new T.MeshLambertMaterial({ color: c, side: T.DoubleSide });
      shades.set(c, m);
    }
    const o = new T.Mesh(g, m);
    o.position.set(...p);
    o.rotation.set(...rot);
    still.add(o);
    if (outline) {
      o.updateMatrix();
      const e = new T.EdgesGeometry(g, 38).applyMatrix4(o.matrix);
      for (const n of e.attributes.position.array) edges.push(n);
      e.dispose();
    }
    return o;
  }
  function box(p: Point, d: Point, c: number, rot?: Point, outline = true) {
    return solid(new T.BoxGeometry(...d), c, p, rot, outline);
  }
  function rod(a: Point, b: Point, r: number, c: number, r2 = r) {
    const u = new T.Vector3(...a),
      v = new T.Vector3(...b),
      diff = v.clone().sub(u);
    const g = new T.CylinderGeometry(r2, r, diff.length(), r < 0.065 ? 7 : 14);
    g.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        diff.normalize(),
      ),
    );
    solid(g, c, u.lerp(v, 0.5).toArray(), undefined, false);
  }
  function line(points: Point[]) {
    for (let i = 1; i < points.length; i++)
      edges.push(...points[i - 1], ...points[i]);
  }
  function sheet(
    w: number,
    h: number,
    p: Point,
    rot: Point,
    texture: T.Texture,
    alpha = false,
  ) {
    texture.colorSpace = T.SRGBColorSpace;
    const mesh = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        map: texture,
        transparent: alpha,
        alphaTest: 0.02,
        side: T.DoubleSide,
      }),
    );
    mesh.position.set(...p);
    mesh.rotation.set(...rot);
    scene.add(mesh);
    return mesh;
  }
  function canvas(w: number, h: number) {
    const el = document.createElement("canvas");
    el.width = w;
    el.height = h;
    return el.getContext("2d")!;
  }
  function bake() {
    const bins = new Map<string, T.BufferGeometry[]>();
    for (const child of still.children) {
      const o = child as T.Mesh<T.BufferGeometry, T.MeshLambertMaterial>;
      o.updateMatrix();
      const g = o.geometry.index
        ? o.geometry.toNonIndexed()
        : o.geometry.clone();
      g.applyMatrix4(o.matrix);
      g.deleteAttribute("uv");
      g.clearGroups();
      illuminate(g, o.material.color);
      // Partition by room fixture so the open book does not draw the roof.
      const key = o.position
        .toArray()
        .map((v) => Math.round(v / 4))
        .join("/");
      const batch = bins.get(key) ?? [];
      batch.push(g);
      bins.set(key, batch);
      o.geometry.dispose();
    }
    still.clear();
    shades.forEach((m) => m.dispose());
    for (const batch of bins.values()) {
      still.add(new T.Mesh(mergeGeometries(batch), pigment));
      batch.forEach((g) => g.dispose());
    }
    const lines = new T.BufferGeometry();
    lines.setAttribute("position", new T.Float32BufferAttribute(edges, 3));
    outlines.add(
      new T.LineSegments(
        lines,
        new T.LineBasicMaterial({
          color: ink,
          transparent: true,
          opacity: settings.ink,
        }),
      ),
    );
    outlines.add(
      new LineSegments2(new LineSegmentsGeometry().setPositions(edges), liner),
    );
    edges.length = 0;
  }
  const prints = new Map<string, T.Texture>();
  function pixel(name: string) {
    if (!prints.has(name)) {
      const t = new T.TextureLoader().load("/pixel/" + name + ".png", redraw);
      t.colorSpace = T.SRGBColorSpace;
      t.magFilter = T.NearestFilter;
      t.minFilter = T.NearestMipmapLinearFilter;
      prints.set(name, t);
    }
    return prints.get(name)!;
  }
  return {
    pixel,
    clear: () => prints.forEach((t) => t.dispose()),
    night: print.night,
    lamp: print.lamp,
    scene,
    ink,
    solid,
    box,
    rod,
    line,
    sheet,
    canvas,
    bake,
    outlines,
    style,
  };
}
export type Studio = ReturnType<typeof studio>;
