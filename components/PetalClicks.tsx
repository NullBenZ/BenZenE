"use client";

import {
  ENABLE_FLOWER_COLLECTION,
  ENABLE_WITHER_SECRET,
  chooseFlower,
  flowerTiers,
  spritePath,
} from "./flowers";
import { useEffect, useRef, useState } from "react";

// Particle tuning. Distances are CSS pixels, durations are ms, angles are radians.
const FLOWER_SIZE = 22;
const PHONE_WIDTH = 640;
const DESKTOP = { burst: 5, maxAlive: 80, pileHeight: 40 };
const PHONE = { burst: 3, maxAlive: 42, pileHeight: 32 };
const CLICK_INTERVAL = 150;

// Motion uses the original 60 Hz simulation, with a small lateral drift.
const FRAME_DURATION = 1000 / 60;
const DRAG_PER_FRAME = 0.96;
const GRAVITY_PER_FRAME = 0.16;
const TERMINAL_FALL_PER_FRAME = 1.2;
const SPEED = [2, 5] as const;
const LIFT = [0.4, 1.1] as const;
const SWAY = [3, 9] as const;
const SWAY_FREQUENCY = [0.8, 1.8] as const;
const MAX_TILT = 0.45;
const MAX_SPIN = 0.014;

// Pile geometry and incremental drawing budget.
const MAX_STORED = 500;
const PILE_COLUMN_WIDTH = 6;
const PILE_STEP = 2;
const PILE_BASE_INSET = 0;
const PAGE_END_SNAP_DISTANCE = 72;
const LANDING_TILT = 0.3;
const LANDINGS_PER_FRAME = 6;

// Reduce density after sustained slow frames, then recover at the same rate.
const FRAME_WEIGHT = 0.1;
const SLOW_FRAME_MS = 22;
const QUALITY_WINDOW_MS = 1000;
const QUALITY_SCALE = 0.6;
const MAX_DELTA_MS = 48;
const MAX_DPR = 2;
const WIDE_WIDTH = 1600;
const RESIZE_DELAY = 150;

type FallingFlower = {
  x: number;
  // Vertical position in document coordinates so every flower falls to the
  // page's actual bottom even when it was clicked far above it.
  y: number;
  vx: number;
  vy: number;
  age: number;
  swayAmplitude: number;
  swayFrequency: number;
  phase: number;
  rotation: number;
  spin: number;
  length: number;
  sprite: HTMLImageElement;
};

type StoredFlower = {
  x: number;
  y: number;
  rotation: number;
  sprite: HTMLImageElement;
  size: number;
};

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function drawFlower(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  rotation: number,
  sprite: HTMLImageElement,
  dpr: number,
) {
  const scale =
    FLOWER_SIZE / Math.max(sprite.naturalWidth, sprite.naturalHeight);
  const width = Math.round(sprite.naturalWidth * scale);
  const height = Math.round(sprite.naturalHeight * scale);
  context.save();
  context.imageSmoothingEnabled = false;
  context.translate(Math.round(x * dpr) / dpr, Math.round(y * dpr) / dpr);
  context.rotate(rotation);
  context.drawImage(sprite, -width / 2, -height / 2, width, height);
  context.restore();
}

export default function PetalClicks() {
  const airCanvasRef = useRef<HTMLCanvasElement>(null);
  const pileCanvasRef = useRef<HTMLCanvasElement>(null);
  const [reducedMotion, setReducedMotion] = useState(true);
  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setReducedMotion(motionQuery.matches);
    syncPreference();
    motionQuery.addEventListener("change", syncPreference);
    return () => motionQuery.removeEventListener("change", syncPreference);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const airCanvas = airCanvasRef.current;
    const pileCanvas = pileCanvasRef.current;
    const airContext = airCanvas?.getContext("2d");
    const pileContext = pileCanvas?.getContext("2d");
    if (!airCanvas || !pileCanvas || !airContext || !pileContext) return;

    const falling: FallingFlower[] = [];
    const landed: StoredFlower[] = [];
    const pileDrawQueue: StoredFlower[] = [];
    const sprites = new Map<string, HTMLImageElement>();
    const pendingBursts: Array<{ x: number; y: number }> = [];
    let pileHeights: number[] = [];
    let width = 0;
    let height = 0;
    const pageRoot = pileCanvas.closest<HTMLElement>(".home-screen, .journey");
    if (!pageRoot) return;
    let pageBottom = 0;
    let pageRootBottom = 0;
    let maxPileHeight = DESKTOP.pileHeight;
    let pileCanvasHeight = maxPileHeight;
    let dpr = 1;
    let frame = 0;
    let lastFrame = 0;
    let lastBurstAt = Number.NEGATIVE_INFINITY;
    let tabVisible = !document.hidden;
    let disposed = false;
    let spritesReady = false;
    let reducedQuality = false;
    let settings = DESKTOP;
    let smoothedFrameMs = 0;
    let slowFrameDuration = 0;
    let recoveryDuration = 0;
    let previousAirBounds: Array<{
      x: number;
      y: number;
      width: number;
      height: number;
    }> = [];

    const positionPileAtDocumentBottom = () => {
      const viewportBottom = window.scrollY + window.innerHeight;
      const snapToViewport =
        pageRootBottom - viewportBottom <= PAGE_END_SNAP_DISTANCE;
      pageRoot.dataset.atPageEnd = String(snapToViewport);
      pageBottom = snapToViewport
        ? Math.min(pageRootBottom, viewportBottom)
        : pageRootBottom;
    };

    const drawStoredPile = () => {
      const canvasWidth = pileCanvas.width / dpr;
      pileContext.setTransform(dpr, 0, 0, dpr, 0, 0);
      pileContext.clearRect(0, 0, canvasWidth, pileCanvasHeight);
      landed.forEach((flower) => {
        drawFlower(
          pileContext,
          flower.x,
          flower.y,
          flower.rotation,
          flower.sprite,
          dpr,
        );
      });
    };

    const rebuildHeightMap = () => {
      const columns = Math.ceil(width / PILE_COLUMN_WIDTH);
      pileHeights = Array.from({ length: columns }, () => 0);
      const baseline = pileCanvasHeight - PILE_BASE_INSET;
      landed.forEach((flower) => {
        const centerColumn = Math.floor(flower.x / PILE_COLUMN_WIDTH);
        const heightAtFlower = Math.max(
          0,
          Math.min(
            maxPileHeight,
            baseline - flower.y - flower.size / 2 + PILE_STEP,
          ),
        );
        [-1, 0, 1].forEach((offset) => {
          const column = centerColumn + offset;
          if (column < 0 || column >= pileHeights.length) return;
          pileHeights[column] = Math.max(
            pileHeights[column],
            heightAtFlower * (offset === 0 ? 1 : 0.5),
          );
        });
      });
    };

    const resize = () => {
      const previousWidth = width || window.innerWidth;
      const previousPileCanvasHeight = pileCanvasHeight;
      width = window.innerWidth;
      height = window.innerHeight;
      settings = width < PHONE_WIDTH ? PHONE : DESKTOP;
      maxPileHeight = settings.pileHeight;
      pileCanvasHeight = maxPileHeight;
      const nextDpr = Math.max(
        1,
        Math.min(
          width > WIDE_WIDTH ? 1 : MAX_DPR,
          window.devicePixelRatio || 1,
        ),
      );
      dpr = nextDpr;
      pageRootBottom = pageRoot.getBoundingClientRect().bottom + window.scrollY;
      positionPileAtDocumentBottom();

      airCanvas.width = Math.round(width * dpr);
      airCanvas.height = Math.round(height * dpr);
      airCanvas.style.width = `${width}px`;
      airCanvas.style.height = `${height}px`;
      airContext.setTransform(dpr, 0, 0, dpr, 0, 0);
      previousAirBounds = [];

      pileCanvas.width = Math.round(width * dpr);
      pileCanvas.height = Math.round(pileCanvasHeight * dpr);
      pileCanvas.style.width = `${width}px`;
      pileCanvas.style.height = `${pileCanvasHeight}px`;
      pileCanvas.style.setProperty("--petal-pile-height", `${maxPileHeight}px`);
      landed.forEach((flower) => {
        flower.x *= width / previousWidth;
        flower.y += pileCanvasHeight - previousPileCanvasHeight;
      });
      rebuildHeightMap();
      drawStoredPile();
      pileDrawQueue.length = 0;
    };

    const storeLanding = (
      x: number,
      length: number,
      source: FallingFlower,
      column: number,
    ) => {
      const baseY = pileCanvasHeight - PILE_BASE_INSET;
      const currentHeight = Math.min(maxPileHeight, pileHeights[column] ?? 0);
      const landY = Math.max(length / 2, baseY - currentHeight - length / 2);
      const stored: StoredFlower = {
        x,
        y: landY,
        rotation: randomBetween(-LANDING_TILT, LANDING_TILT),
        sprite: source.sprite,
        size: length,
      };

      landed.push(stored);
      if (landed.length > MAX_STORED) landed.shift();
      pileDrawQueue.push(stored);

      if (currentHeight < maxPileHeight) {
        const neighbors = [
          { index: column - 1, increment: PILE_STEP / 2 },
          { index: column, increment: PILE_STEP },
          { index: column + 1, increment: PILE_STEP / 2 },
        ];
        neighbors.forEach(({ index, increment }) => {
          if (index < 0 || index >= pileHeights.length) return;
          pileHeights[index] = Math.min(
            maxPileHeight,
            (pileHeights[index] ?? 0) + increment,
          );
        });
      }
    };

    const scheduleFrame = () => {
      if (
        frame ||
        !tabVisible ||
        (!falling.length && !pileDrawQueue.length) ||
        disposed
      )
        return;
      frame = window.requestAnimationFrame(tick);
    };

    const spawnBurst = (x: number, y: number) => {
      const scale = reducedQuality ? QUALITY_SCALE : 1;
      const amount = Math.max(1, Math.floor(settings.burst * scale));
      const aliveLimit = Math.floor(settings.maxAlive * scale);
      const spawnCount = Math.min(
        amount,
        Math.max(0, aliveLimit - falling.length),
      );
      const spawned: string[] = [];
      for (let index = 0; index < spawnCount; index += 1) {
        const direction = randomBetween(0, Math.PI * 2);
        const speed = randomBetween(...SPEED);
        const name = chooseFlower();
        const sprite = sprites.get(name);
        if (!sprite) continue;
        spawned.push(name);
        falling.push({
          x,
          y: y + window.scrollY,
          vx: Math.cos(direction) * speed,
          vy: Math.sin(direction) * speed - randomBetween(...LIFT),
          age: 0,
          swayAmplitude: randomBetween(...SWAY),
          swayFrequency: randomBetween(...SWAY_FREQUENCY),
          phase: randomBetween(0, Math.PI * 2),
          rotation: randomBetween(-MAX_TILT, MAX_TILT),
          spin: randomBetween(-MAX_SPIN, MAX_SPIN),
          length: FLOWER_SIZE,
          sprite,
        });
      }
      if (spawned.length && (ENABLE_FLOWER_COLLECTION || ENABLE_WITHER_SECRET))
        window.dispatchEvent(
          new CustomEvent("benzene-bloom", { detail: spawned }),
        );
      scheduleFrame();
    };

    const onDocumentClick = (event: MouseEvent) => {
      const letter =
        event.target instanceof Element &&
        event.target.closest("[data-letter]");
      if (
        letter &&
        (event.defaultPrevented || !letter.hasAttribute("data-popping"))
      )
        return;
      if (
        !event.isTrusted ||
        (!event.detail && !letter) ||
        !window.getSelection()?.isCollapsed ||
        (!letter &&
          event.target instanceof Element &&
          event.target.closest(
            "a, button, input, textarea, select, label, summary, dialog, [contenteditable], .inventory-panel",
          )) ||
        document.documentElement.dataset.themeTransitioning === "true"
      )
        return;
      const now = performance.now();
      if (!letter && now - lastBurstAt < CLICK_INTERVAL) return;
      lastBurstAt = now;
      const rect = letter ? letter.getBoundingClientRect() : undefined;
      const x =
        rect && !event.detail ? rect.left + rect.width / 2 : event.clientX;
      const y =
        rect && !event.detail ? rect.top + rect.height / 2 : event.clientY;
      if (spritesReady) spawnBurst(x, y);
      else if (pendingBursts.length < settings.maxAlive)
        pendingBursts.push({ x, y });
    };

    const tick = (now: number) => {
      frame = 0;
      if (!tabVisible || disposed) return;
      const delta = lastFrame
        ? Math.min(MAX_DELTA_MS, now - lastFrame)
        : FRAME_DURATION;
      const frameFactor = delta / FRAME_DURATION;
      const seconds = delta / 1000;
      lastFrame = now;
      smoothedFrameMs = smoothedFrameMs
        ? smoothedFrameMs * (1 - FRAME_WEIGHT) + delta * FRAME_WEIGHT
        : delta;
      if (smoothedFrameMs > SLOW_FRAME_MS) {
        slowFrameDuration += delta;
        recoveryDuration = 0;
        if (slowFrameDuration >= QUALITY_WINDOW_MS && !reducedQuality) {
          reducedQuality = true;
          const aliveLimit = Math.floor(settings.maxAlive * QUALITY_SCALE);
          falling.splice(aliveLimit);
        }
      } else {
        slowFrameDuration = 0;
        recoveryDuration += delta;
        if (recoveryDuration >= QUALITY_WINDOW_MS) reducedQuality = false;
      }
      airContext.setTransform(dpr, 0, 0, dpr, 0, 0);
      previousAirBounds.forEach(
        ({ x, y, width: boundsWidth, height: boundsHeight }) => {
          airContext.clearRect(x, y, boundsWidth, boundsHeight);
        },
      );
      previousAirBounds = [];

      for (let index = falling.length - 1; index >= 0; index -= 1) {
        const flower = falling[index];
        flower.age += seconds;
        flower.vx *= DRAG_PER_FRAME ** frameFactor;
        flower.vy = Math.min(
          TERMINAL_FALL_PER_FRAME,
          flower.vy * DRAG_PER_FRAME ** frameFactor +
            GRAVITY_PER_FRAME * frameFactor,
        );
        flower.x += flower.vx * frameFactor;
        flower.y += flower.vy * frameFactor;
        flower.rotation += flower.spin * frameFactor;

        if (flower.x < -flower.length || flower.x > width + flower.length) {
          falling.splice(index, 1);
          continue;
        }

        const sway =
          Math.sin(flower.age * flower.swayFrequency + flower.phase) *
          flower.swayAmplitude;
        const drawX = flower.x + sway;
        const column = Math.max(
          0,
          Math.min(
            pileHeights.length - 1,
            Math.floor(drawX / PILE_COLUMN_WIDTH),
          ),
        );
        const pileHeight = Math.min(maxPileHeight, pileHeights[column] ?? 0);
        const pileTop = pageBottom - PILE_BASE_INSET - pileHeight;
        if (flower.y + flower.length / 2 >= pileTop) {
          storeLanding(drawX, flower.length, flower, column);
          falling.splice(index, 1);
          continue;
        }

        const screenY = flower.y - window.scrollY;
        if (screenY < -flower.length || screenY > height + flower.length)
          continue;
        drawFlower(
          airContext,
          drawX,
          screenY,
          flower.rotation,
          flower.sprite,
          dpr,
        );
        const extent = flower.length * 0.8 + 2;
        const bounds = {
          x: Math.max(0, drawX - extent),
          y: Math.max(0, flower.y - window.scrollY - extent),
          width: Math.min(width, extent * 2),
          height: Math.min(height, extent * 2),
        };
        previousAirBounds.push(bounds);
      }

      for (
        let count = 0;
        count < LANDINGS_PER_FRAME && pileDrawQueue.length;
        count += 1
      ) {
        const flower = pileDrawQueue.shift();
        if (!flower) break;
        drawFlower(
          pileContext,
          flower.x,
          flower.y,
          flower.rotation,
          flower.sprite,
          dpr,
        );
      }

      if (falling.length || pileDrawQueue.length) scheduleFrame();
      else {
        lastFrame = 0;
      }
    };

    const onVisibilityChange = () => {
      tabVisible = !document.hidden;
      if (!tabVisible && frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
        lastFrame = 0;
      } else if (tabVisible) {
        scheduleFrame();
      }
    };

    const onScroll = () => {
      positionPileAtDocumentBottom();
      scheduleFrame();
    };

    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    const onResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resizeTimer = undefined;
        resize();
      }, RESIZE_DELAY);
    };

    const updatePageGeometry = () => {
      pageRootBottom = pageRoot.getBoundingClientRect().bottom + window.scrollY;
      positionPileAtDocumentBottom();
    };
    // Decode the small transparent PNGs once. Both themes share the same images.
    const loadSprite = async (name: string) => {
      const image = new Image();
      image.src = spritePath(name);
      try {
        await image.decode();
        if (!disposed) sprites.set(name, image);
      } catch {
        console.warn("Could not load flower sprite", name);
      }
    };
    void Promise.all(
      flowerTiers.flatMap(({ flowers }) => flowers.map(loadSprite)),
    ).then(() => {
      if (disposed) return;
      spritesReady = true;
      pendingBursts.splice(0).forEach(({ x, y }) => spawnBurst(x, y));
    });
    const pageSizeObserver = new ResizeObserver(updatePageGeometry);
    pageSizeObserver.observe(document.body);
    pageSizeObserver.observe(pageRoot);

    resize();
    document.addEventListener("click", onDocumentClick, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      disposed = true;
      if (frame) window.cancelAnimationFrame(frame);
      if (resizeTimer) clearTimeout(resizeTimer);
      document.removeEventListener("click", onDocumentClick);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      pageSizeObserver.disconnect();
      falling.length = 0;
      landed.length = 0;
      pileDrawQueue.length = 0;
      sprites.clear();
      pendingBursts.length = 0;
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <>
      <canvas
        ref={pileCanvasRef}
        className="petal-clicks-pile"
        aria-hidden="true"
      />
      <canvas
        ref={airCanvasRef}
        className="petal-clicks-air"
        aria-hidden="true"
      />
    </>
  );
}
