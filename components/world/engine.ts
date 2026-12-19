import * as T from "three";
import { phase } from "../story/portrait";
import { studio } from "./studio";
import { hills } from "./hills";
import { attic } from "./attic";
import { cranes } from "./cranes";
import { cast } from "./cast";
import { path, printSettings, settings, rail } from "./path";
export function engine(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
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
    antialias: false,
    alpha: false,
    powerPreference: "high-performance",
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(53, 1, 0.025, 120);
  const s = studio(scene, () => {
      dirty = true;
    }),
    town = hills(s),
    room = attic(s, () => {
      dirty = true;
    }),
    birds = cranes(s),
    actors = cast(s);
  let folding = false;
  s.bake();
  const paths = [
    path(false, false),
    path(true, false),
    path(false, true),
    path(true, true),
  ].map(rail);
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

    quality: 0,
    ...printSettings,
  };
  function resize() {
    phone = innerWidth / innerHeight < 0.93;
    const ratio = phone ? 0.9 : Math.min(0.68, Math.max(0.5, 780 / innerWidth));
    renderer.setPixelRatio(
      state.density *
        (state.quality ||
          Math.min(
            ratio,
            Math.sqrt(
              (software ? 580000 : 1040000) / (innerWidth * innerHeight),
            ),
          )),
    );
    s.style(state);
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    dirty = true;
  }
  const lamp = canvas.parentElement!.querySelector<HTMLButtonElement>(".lamp")!;
  const bulbScreen = new T.Vector3();
  let page = 0;
  const ray = new T.Raycaster(),
    cursor = new T.Vector2();
  let drag: { id: number; x: number; y: number; pet: boolean } | undefined;
  function paint() {
    const begin =
      process.env.NODE_ENV === "development" ? performance.now() : 0;
    const night = document.documentElement.dataset.theme === "dark",
      p = state.p;
    const { eye, target, fov } = paths[+night + (phone ? 2 : 0)](p);
    const reading = 1 - phase(Math.abs(p - 2), 0.008, 0.29);
    const pageWidth = phone
      ? Math.min(0.89 * camera.aspect, 0.55)
      : Math.min(0.91 * camera.aspect, 1.21);
    const lens =
      (2 * Math.atan((phone ? 0.6 : 1.2) / pageWidth / 2 / 1.107) * 180) /
      Math.PI;
    if (phone) {
      eye[2] += reading * (0.3 - 0.6 * page);
      target[2] += reading * (0.3 - 0.6 * page);
    }
    camera.position.set(...eye);
    camera.lookAt(...target);
    camera.fov = fov + (lens - fov) * reading;
    camera.updateProjectionMatrix();
    renderer.setClearColor(night ? 0x171e45 : 0x86c5e5);
    camera.updateMatrixWorld();
    town.animate(night, time, p);
    s.lamp.value = Number(lamp.getAttribute("aria-pressed") === "true");
    if (night && Math.abs(p - 1) < 0.14) {
      bulbScreen.copy(room.lamp.position).project(camera);
      lamp.style.left = (bulbScreen.x + 1) * 50 + "%";
      lamp.style.top = (1 - bulbScreen.y) * 50 + "%";
    }
    room.animate(night, p, time, phone ? page : -1);
    folding = birds.animate(night, time);
    actors.animate(night, time, p);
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
          camera.fov.toFixed(1) + "°   " + fps + " FPS",
          renderer.info.render.calls +
            " draws   " +
            renderer.info.render.triangles +
            " triangles",
          (performance.now() - begin).toFixed(2) +
            " ms CPU submit · " +
            renderer.info.memory.textures +
            " textures",
          canvas.width +
            "×" +
            canvas.height +
            " · " +
            renderer.info.programs?.length +
            " programs",
        ].join("\n");
    }
  }
  function tick(now: number) {
    if (document.hidden) return;
    const active =
      state.ambient &&
      (![2, 3, 4].includes(state.p) || folding) &&
      !document.documentElement.dataset.themeTransitioning;
    if (
      dirty ||
      (active && now - last >= 1000 / (software ? 10 : settings.ambientFps) - 1)
    ) {
      if (state.ambient)
        time += last ? Math.max(0, Math.min(0.6, (now - last) / 1000)) : 0;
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
    last = 0;
    if (!document.hidden) raf = requestAnimationFrame(tick);
  }
  function interact(e: PointerEvent) {
    if (!e.isPrimary || !state.ambient) return;
    if (
      e.type === "pointerup" ||
      e.type === "pointercancel" ||
      e.type === "pointerleave"
    ) {
      drag = undefined;

      return;
    }
    cursor.set(
      (e.clientX / innerWidth) * 2 - 1,
      1 - (e.clientY / innerHeight) * 2,
    );

    ray.setFromCamera(cursor, camera);
    const uv = actors.cat.visible && ray.intersectObject(actors.cat)[0]?.uv;
    const over = uv && uv.x > 0.08 && uv.x < 0.88 && uv.y > 0.09 && uv.y < 0.83;
    if (e.type === "pointerdown") {
      if (over)
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, pet: false };
      else if (!town.hit(ray, time)) {
        birds.hit(ray, time);
        room.touch(ray, time);
      }
      dirty = true;
    }
    if (!over) return;
    actors.react(time);
    if (drag && drag.id === e.pointerId) {
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (
        !drag.pet &&
        Math.abs(dx) > 5 &&
        (e.pointerType === "mouse" || Math.abs(dx) > Math.abs(dy) * 1.4)
      ) {
        drag.pet = true;
        canvas.setPointerCapture(e.pointerId);
      }
      if (drag.pet) {
        actors.react(time, Math.min(32, Math.hypot(dx, dy)));
        drag.x = e.clientX;
        drag.y = e.clientY;
        dirty = true;
      }
    }
  }
  const events = [
    "pointerdown",
    "pointermove",
    "pointerup",
    "pointerleave",
    "pointercancel",
  ] as const;
  resize();
  paint();
  visibility();
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", visibility);
  events.forEach((e) => canvas.addEventListener(e, interact));
  return {
    state,
    resize,
    paint,
    update(p: number, leaf: number) {
      if (state.p !== p || leaf !== page) {
        page = leaf;
        state.p = p;
        dirty = true;
      }
    },
    destroy() {
      cancelAnimationFrame(raf);

      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", visibility);
      events.forEach((e) => canvas.removeEventListener(e, interact));
      s.clear();
      scene.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.LineSegments) {
          if (o instanceof T.InstancedMesh) o.dispose();
          o.geometry.dispose();
          o.material.map?.dispose();
          o.material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
