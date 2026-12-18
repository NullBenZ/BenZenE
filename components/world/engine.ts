import * as T from "three";
import { studio } from "./studio";
import { hills } from "./hills";
import { attic } from "./attic";
import { cast } from "./cast";
import { path, settings, view } from "./path";
export function engine(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", {
    alpha: false,
    antialias: !matchMedia("(pointer:coarse)").matches,
  });
  if (!context) throw Error("WebGL unavailable");
  const ext = context.getExtension("WEBGL_debug_renderer_info");
  const software =
    ext &&
    /swiftshader|llvmpipe/i.test(
      context.getParameter(ext.UNMASKED_RENDERER_WEBGL),
    );
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(53, 1, 0.025, 120);
  const s = studio(scene),
    town = hills(s),
    room = attic(s),
    actors = cast(s);
  s.bake();
  const paths = [
    path(false, false),
    path(true, false),
    path(false, true),
    path(true, true),
  ];
  let raf = 0,
    last = 0,
    start = performance.now(),
    frames = 0,
    fps = 0,
    time = 0,
    dirty = true,
    phone = false;
  const state = {
    p: 0,
    ambient: true,
    outlines: true,
    character: true,
    quality: 0,
  };
  function resize() {
    phone = innerWidth / innerHeight < 0.93;
    renderer.setPixelRatio(
      state.quality ||
        Math.min(
          devicePixelRatio,
          phone ? settings.phoneDpr : settings.desktopDpr,
          software ? Math.min(1, 1280 / innerWidth) : 2,
        ),
    );
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    dirty = true;
  }
  function paint() {
    const night = document.documentElement.dataset.theme === "dark",
      p = state.p;
    const { eye, target, fov } = view(paths[+night + (phone ? 2 : 0)], p);
    camera.position.set(...eye);
    camera.lookAt(...target);
    camera.fov = fov;
    camera.updateProjectionMatrix();
    scene.background = new T.Color(night ? 0x171e45 : 0x74bdf3);
    town(night, time, p);
    room(night, p);
    actors.animate(night, time, p);
    actors.person.visible = state.character;
    s.outlines.visible = state.outlines;
    renderer.render(scene, camera);
    if (process.env.NODE_ENV === "development") {
      const stats = document.querySelector("#render-stats");
      if (stats)
        stats.textContent = [
          ...[
            "Eye " + eye.map((n) => n.toFixed(2)).join(" "),
            "Target " + target.map((n) => n.toFixed(2)).join(" "),
          ],
          fov.toFixed(1) + "°   " + fps + " FPS",
          renderer.info.render.calls +
            " draws   " +
            renderer.info.render.triangles +
            " triangles",
        ].join("\n");
    }
  }
  function tick(now: number) {
    if (document.hidden) return;
    const active =
      state.ambient &&
      (state.p < 1.77 || state.p > 3.34) &&
      !document.documentElement.dataset.themeTransitioning;
    if (
      dirty ||
      (active && now - last >= 1000 / (software ? 2 : settings.ambientFps) - 1)
    ) {
      if (state.ambient) time += Math.min(0.08, (now - last) / 1000);
      paint();
      dirty = false;
      last = now;
      frames++;
      if (now - start > 1000) {
        fps = Math.round((1000 * frames) / (now - start));
        frames = 0;
        start = now;
      }
    }
    raf = requestAnimationFrame(tick);
  }
  function visibility() {
    cancelAnimationFrame(raf);
    if (!document.hidden) raf = requestAnimationFrame(tick);
  }
  function interact(e: PointerEvent) {
    const ray = new T.Raycaster();
    ray.setFromCamera(
      new T.Vector2(
        (e.clientX / innerWidth) * 2 - 1,
        1 - (e.clientY / innerHeight) * 2,
      ),
      camera,
    );
    if (ray.intersectObject(actors.cat).length) actors.react(time);
  }
  resize();
  paint();
  visibility();
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", visibility);
  canvas.addEventListener("pointerdown", interact);
  return {
    state,
    resize,
    paint,
    update(p: number) {
      if (state.p !== p) {
        state.p = p;
        dirty = true;
      }
    },
    destroy() {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", visibility);
      canvas.removeEventListener("pointerdown", interact);
      scene.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.LineSegments) {
          o.geometry.dispose();
          o.material.map?.dispose();
          o.material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
