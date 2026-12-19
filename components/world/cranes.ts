import * as T from "three";
import type { Point } from "./path";
import type { Studio } from "./studio";

// Creased diamond body, reverse-folded beak, long tail and two mountain folds.
export function cranes(s: Studio) {
  const birds: T.Group[] = [];
  const wings: T.Mesh[] = [];
  const paper = new T.MeshBasicMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  });
  function fold(at: Point, size: number, angle: number, red = false) {
    const group = new T.Group();
    const palette = (
      red
        ? [0x9c3a39, 0xc55243, 0xef7861, 0xffae79]
        : [0x8d8691, 0xbbad9d, 0xead9b8, 0xfff5da]
    ).map((v) => new T.Color(v));
    const left: Point = [-0.37, 0, 0],
      right: Point = [0.36, 0, 0],
      tip: Point = [-0.04, 0.55, 0];
    function piece(draw: (face: (c: number, ...pts: Point[]) => void) => void) {
      const coords: number[] = [],
        rgb: number[] = [];
      draw((c, ...pts) =>
        pts.forEach((v) => {
          coords.push(...v);
          rgb.push(...palette[c].toArray());
        }),
      );
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
      g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
      const mesh = new T.Mesh(g, paper);
      group.add(mesh);
      return mesh;
    }
    piece((face) => {
      for (const k of [-1, 1]) {
        const hip: Point = [0, 0.14, 0.19 * k],
          neck: Point = [-0.72, 0.92, 0.018 * k],
          nape: Point = [-0.55, 0.81, 0.018 * k];
        face(2, left, tip, hip);
        face(1, hip, tip, right);
        face(0, left, hip, right);
        face(3, left, neck, nape);
        face(2, nape, [0, 0.14, 0], left);
        face(1, neck, [-1.02, 0.61, 0], nape);
        face(3, right, [1.04, 0.82, 0], hip);
        face(2, [0.19, 0.36, 0], [1.04, 0.82, 0], hip);
      }
    });
    for (const k of [-1, 1]) {
      const wing = piece((face) => {
        const end: Point = [0.22, 0.33, k * 1.12],
          crease: Point = [0, 0.11, k * 0.3];
        face(2, [-0.32, 0, 0], end, crease);
        face(3, crease, end, [0.34, 0, 0]);
        face(1, [-0.32, 0, 0], crease, [0.34, 0, 0]);
      });
      wing.position.y = 0.14;
      wings.push(wing);
    }
    group.position.set(...at);
    group.scale.setScalar(size);
    group.rotation.y = angle;
    birds.push(group);
    s.scene.add(group);
  }
  fold([-0.94, 1.28, 0.16], 0.214, -0.53, true);
  fold([2.82, 1, 2.73], 0.122, 0.88);
  fold([-0.81, 0.47, -3.41], 0.21, -0.39);
  fold([2.837, 1.077, 4.146], 0.062, 0.92, true);
  let selected = -1,
    started = -2;
  return {
    hit(ray: T.Raycaster, t: number) {
      const i = birds.findIndex((g) => ray.intersectObject(g, true).length > 0);
      if (i >= 0 && t - started > 1.24) {
        selected = i;
        started = t;
      }
    },
    animate(night: boolean, t: number) {
      paper.color.set(night ? 0xe7c9c1 : 0xffffff);
      const u = Math.min(1, (t - started) / 1.24);
      wings.forEach((wing, i) => {
        wing.rotation.x =
          selected === Math.floor(i / 2)
            ? (i % 2 ? 1 : -1) *
              Math.sin(Math.PI * u) ** 2 *
              (0.3 + 0.22 * Math.sin(9 * u))
            : 0;
      });
      return u < 1;
    },
  };
}
