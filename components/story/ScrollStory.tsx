"use client";

import { useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { portrait, phase } from "./portrait";
import { loadBlooms, world } from "./world";

export function ScrollStory() {
  const slotRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const slot = slotRef.current!;
    const canvas = canvasRef.current!;
    const art = document.querySelector<HTMLElement>("#hero-art-slot")!;
    const image = art.querySelector("img")!;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      slot.hidden = true;
      return;
    }
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let release: (() => void) | undefined;
    let setup: (() => void) | undefined;
    const initialize = async () => {
      const [images] = await Promise.all([
        loadBlooms(),
        image.decode(),
        document.fonts.ready,
      ]);
      if (disposed) return;
      const render = world(images);
      setup = () => {
        release?.();
        art.style.removeProperty("opacity");
        if (motion.matches) {
          canvas.width = canvas.height = 560;
          ctx.drawImage(render(0.5), 0, 0);
          release = undefined;
          return;
        }
        let data: ReturnType<typeof portrait>;
        let w = 0,
          h = 0,
          aw = 0,
          ah = 0,
          cx = 0,
          cy = 0,
          tx = 0,
          ty = 0,
          size = 0,
          slotHeight = 0,
          finish = 0;
        let previousAngle = -1;
        let current: HTMLCanvasElement;
        let sampleKey = "";
        const measure = () => {
          art.style.removeProperty("transform");
          const start = art.getBoundingClientRect(),
            end = slot.getBoundingClientRect();
          w = document.documentElement.clientWidth;
          h = window.innerHeight;
          aw = start.width;
          ah = start.height;
          cx = start.left + aw / 2;
          cy = start.top + window.scrollY + ah / 2;
          tx = end.left + end.width / 2;
          ty = end.top + window.scrollY + end.height / 2;
          size = end.width;
          slotHeight =
            end.top - slot.parentElement!.getBoundingClientRect().top;
          finish = Math.max(h * 0.94, ty - h * 0.5);
          const dpr = Math.min(1.5, devicePixelRatio);
          if (canvas.width !== Math.round(w * dpr))
            canvas.width = Math.round(w * dpr);
          if (canvas.height !== Math.round(h * dpr))
            canvas.height = Math.round(h * dpr);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          const key = aw + ":" + document.documentElement.dataset.theme;
          if (key === sampleKey) return;
          sampleKey = key;
          current = render(0);
          previousAngle = 0;
          data = portrait(
            image,
            current,
            aw,
            document.documentElement.dataset.theme === "dark",
          );
        };
        const draw = () => {
          const y = window.scrollY;
          const ink = phase(y, 0, h * 0.23);
          const split = phase(y, h * 0.32, h * 0.68);
          const mobile = w <= 900;
          const assemble = phase(
            y,
            finish - (mobile ? h * 0.48 : h * 0.53),
            finish,
          );
          const camera = phase(y, finish, ty + size * 0.2);
          const centerY = ty - y;
          art.style.opacity = String(1 - ink);
          art.style.transform = `translateY(${Math.min(y, h * 0.23) * 0.88}px)`;
          ctx.clearRect(0, 0, w, h);
          if (!ink || centerY < -size / 2) return;
          const { still, cells, cols, rows } = data;
          const x0 = cx - aw / 2;
          const y0 =
            cy - Math.min(y, h * 0.38) + Math.min(y, h * 0.23) * 0.88 - ah / 2;
          ctx.imageSmoothingEnabled = true;
          ctx.globalAlpha = ink;
          if (!split) {
            ctx.drawImage(still, x0, y0, aw, ah);
            return;
          }
          const step = Math.round(camera * 100);
          if (previousAngle !== step) {
            current = render(step / 100);
            previousAngle = step;
          }
          const solid = phase(assemble, 0.79, 1);
          if (solid < 1) {
            const cellW = aw / cols,
              cellH = ah / rows;
            const gather = phase(y, h * 0.68, finish - h * 0.24);
            const rail = mobile
              ? phase(y, h * 0.46, h * 0.8) * (1 - phase(assemble, 0.05, 0.86))
              : 0;
            const scatterY = mobile ? h * 0.3 : h * 0.43;
            const scatterSize = mobile ? w * 0.91 : Math.min(w * 0.4, 560);
            const count = cells.length;
            for (let i = 0; i < count; i++) {
              const cell = cells[i];
              const { x, y: row, dx, dy, lag, to } = cell;
              const release = phase(
                split,
                lag * 0.24 + (row / rows) * 0.18,
                0.65 + lag * 0.35,
              );
              const land = phase(assemble, lag * 0.32, 0.66 + lag * 0.34);
              const sourceX = x0 + (x + 0.5) * cellW;
              const sourceY = y0 + (row + 0.5) * cellH;
              const spreadX = cx + dx * scatterSize * (mobile ? 0.88 : 1);
              const spreadY =
                scatterY + dy * scatterSize * 0.84 + gather * h * 0.14;
              const looseX = sourceX + (spreadX - sourceX) * release;
              const looseY = sourceY + (spreadY - sourceY) * release;
              let px = looseX + (tx + to.x * size - looseX) * land;
              let py = looseY + (centerY + to.y * size - looseY) * land;
              if (rail) {
                const side = 8 + lag * 8;
                px += ((dx < 0 ? side : w - side) - px) * rail;
                py += ((0.5 + dy * 0.82) * h - py) * rail;
              }
              // Keep the narrow mobile procession outside the About copy.
              if (mobile) {
                const floor = centerY - size / 2;
                if (assemble > 0)
                  py +=
                    Math.max(0, floor + lag * 32 - py) *
                    phase(assemble, 0, 0.32);
                if (
                  px > 19 &&
                  px < w - 19 &&
                  py > floor - slotHeight &&
                  py < floor
                )
                  continue;
              }
              if (py < 0 || py > h || (!mobile && px < tx - size * 0.55))
                continue;
              const thinning = phase(lag, 0.018, 0.35) * release * (1 - land);
              const alpha =
                (1 - solid) * (1 - thinning * 0.93) * (1 - rail * 0.92);
              if (alpha < 0.035) continue;
              ctx.globalAlpha = alpha;
              const square = phase(assemble, lag * 0.19, 0.36 + lag * 0.18);
              if (square < 1) {
                ctx.globalAlpha = alpha * (1 - square);
                ctx.drawImage(
                  still,
                  x * 10,
                  row * 16,
                  10,
                  16,
                  px - cellW / 2,
                  py - cellH / 2,
                  cellW,
                  cellH,
                );
              }
              if (square) {
                const edge = size / 108 + 1;
                ctx.globalAlpha = alpha * square;
                ctx.fillStyle = to.color;
                ctx.fillRect(px - edge / 2, py - edge / 2, edge, edge);
              }
            }
          }
          if (solid) {
            ctx.globalAlpha = solid;
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(
              current,
              tx - size / 2,
              centerY - size / 2,
              size,
              size,
            );
          }
          ctx.globalAlpha = 1;
        };
        measure();
        const trigger = ScrollTrigger.create({
          trigger: slot,
          start: 0,
          end: "bottom top",
          onUpdate: draw,
          onRefresh: () => {
            measure();
            draw();
          },
        });
        const observer = new MutationObserver(() => {
          measure();
          draw();
        });
        observer.observe(document.documentElement, {
          attributeFilter: ["data-theme"],
        });
        draw();
        release = () => {
          trigger.kill();
          observer.disconnect();
          art.style.removeProperty("transform");
          art.style.removeProperty("opacity");
        };
      };
      setup();
      motion.addEventListener("change", setup);
    };
    const cleanup = () => {
      if (setup) motion.removeEventListener("change", setup);
      release?.();
    };
    void initialize().catch(() => {
      cleanup();
      slot.hidden = true;
    });
    return () => {
      disposed = true;
      cleanup();
    };
  }, []);
  return (
    <div className="island-slot" ref={slotRef} aria-hidden="true">
      <canvas ref={canvasRef} className="scroll-story" />
    </div>
  );
}

export function Garden() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      canvas.hidden = true;
      return;
    }
    let disposed = false;
    let resize: ResizeObserver | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        void loadBlooms().then((images) => {
          if (disposed) return;
          resize = new ResizeObserver(() => {
            const scene = world(
              images,
              true,
              canvas.clientWidth / canvas.clientHeight,
            )(0);
            canvas.width = scene.width;
            canvas.height = scene.height;
            ctx.drawImage(scene, 0, 0);
          });
          resize.observe(canvas);
        });
      },
      { rootMargin: "300px" },
    );
    observer.observe(canvas);
    return () => {
      disposed = true;
      observer.disconnect();
      resize?.disconnect();
    };
  }, []);
  return <canvas ref={ref} className="garden" aria-hidden="true" />;
}
