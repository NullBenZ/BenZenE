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
  const s = studio(scene),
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
    character: true,
    quality: 0,
    ...printSettings,
  };
  function resize() {
    phone = innerWidth / innerHeight < 0.93;
    renderer.setPixelRatio(
      state.density *
        (state.quality ||
          Math.min(
            devicePixelRatio,
            phone ? settings.phoneDpr : settings.desktopDpr,
            software
              ? Math.min(1, Math.sqrt(600000 / (innerWidth * innerHeight)))
              : 2,
          )),
    );
    s.style(state);
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    dirty = true;
  }
  let page = Number(
      document.querySelector<HTMLElement>(".sketchbook")?.dataset.page || 0,
    ),
    desired = page;
  function flip(e: Event) {
    desired = (e as CustomEvent<number>).detail;
    last = performance.now();
    dirty = true;
  }
  window.addEventListener("benzene:leaf", flip);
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
      eye[2] += reading * 0.6 * (page - 0.5);
      target[2] += reading * 0.6 * (page - 0.5);
    }
    camera.position.set(...eye);
    camera.lookAt(...target);
    camera.fov = fov + (lens - fov) * reading;
    camera.updateProjectionMatrix();
    renderer.setClearColor(night ? 0x171e45 : 0x86c5e5);
    town(night, time, p);
    room(night, p);
    folding = birds.animate(night, time);
    actors.animate(night, time, p, state.character);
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
      (state.p < 1.77 || state.p > 3.34 || folding) &&
      !document.documentElement.dataset.themeTransitioning;
    if (
      dirty ||
      page !== desired ||
      (active && now - last >= 1000 / (software ? 10 : settings.ambientFps) - 1)
    ) {
      if (state.ambient)
        time += last ? Math.max(0, Math.min(0.6, (now - last) / 1000)) : 0;
      if (page !== desired) {
        if (!state.ambient) page = desired;
        page +=
          (desired - page) * (1 - Math.exp(-0.014 * Math.max(0, now - last)));
        if (Math.abs(desired - page) < 0.002) page = desired;
      }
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
    const ray = new T.Raycaster();
    ray.setFromCamera(
      new T.Vector2(
        (e.clientX / innerWidth) * 2 - 1,
        1 - (e.clientY / innerHeight) * 2,
      ),
      camera,
    );
    if (!state.ambient) return;
    if (state.p >= 1.77 && state.p <= 3.34) last = performance.now();
    birds.hit(ray, time);
    dirty = true;
    if (actors.cat.visible) {
      const uv = ray.intersectObject(actors.cat)[0]?.uv;
      if (uv && uv.x > 0.13 && uv.x < 0.8 && uv.y < 0.95) actors.react(time);
    }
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
      window.removeEventListener("benzene:leaf", flip);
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
