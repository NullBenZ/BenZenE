import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Point } from "./path";
import { settings } from "./path";

export function studio(scene: T.Scene) {
  const ink = 0x212338;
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
    const g = new T.CylinderGeometry(r2, r, diff.length(), 16);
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
    const batch: T.BufferGeometry[] = [];
    for (const child of still.children) {
      const o = child as T.Mesh<T.BufferGeometry, T.MeshLambertMaterial>;
      o.updateMatrix();
      const g = o.geometry.index
        ? o.geometry.toNonIndexed()
        : o.geometry.clone();
      g.applyMatrix4(o.matrix);
      g.deleteAttribute("uv");
      g.clearGroups();
      const rgb = new Float32Array(g.attributes.position.count * 3);
      for (let i = 0; i < rgb.length; i += 3) o.material.color.toArray(rgb, i);
      g.setAttribute("color", new T.BufferAttribute(rgb, 3));
      batch.push(g);
      o.geometry.dispose();
    }
    still.clear();
    shades.forEach((m) => m.dispose());
    still.add(
      new T.Mesh(
        mergeGeometries(batch),
        new T.MeshLambertMaterial({
          vertexColors: true,
          side: T.DoubleSide,
          flatShading: true,
        }),
      ),
    );
    batch.forEach((g) => g.dispose());
    const lines = new T.BufferGeometry();
    lines.setAttribute("position", new T.Float32BufferAttribute(edges, 3));
    outlines.add(
      new T.LineSegments(
        lines,
        new T.LineBasicMaterial({
          color: ink,
          opacity: settings.ink,
          transparent: true,
        }),
      ),
    );
    edges.length = 0;
  }
  return { scene, ink, solid, box, rod, line, sheet, canvas, bake, outlines };
}
export type Studio = ReturnType<typeof studio>;
