"use client";

import gsap from "gsap";
import { useEffect, useRef, useState } from "react";

// Particle tuning. Distances are CSS pixels, durations are ms, angles are radians.
// The two sprite colours come from the active CSS theme.
const GLYPHS = ["#", "@", "%", "&", "*", "+", "/", "0", "1"];
const PIXELS = [
  [3, 3],
  [4, 4],
  [6, 3],
  [3, 5],
  [7, 2],
];
const GLYPH_SIZE = 15;
const GLYPH_FONT = `bold ${GLYPH_SIZE}px monospace`;
const GLYPH_SHARE = 0.45;
const ACCENT_CHANCE = 0.15;
const COLOR_TOKENS = ["--text", "--accent"];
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
const PILE_OPACITY = 0.85;
const LANDINGS_PER_FRAME = 6;
const SHOW_PETAL_COUNTER = false;

// Reduce density after sustained slow frames, then recover at the same rate.
const FRAME_WEIGHT = 0.1;
const SLOW_FRAME_MS = 22;
const QUALITY_WINDOW_MS = 1000;
const QUALITY_SCALE = 0.6;
const MAX_DELTA_MS = 48;
const MAX_DPR = 2;
const WIDE_WIDTH = 1600;
const SPRITES_PER_CHUNK = 12;
const RESIZE_DELAY = 150;

const SHAPES = [...GLYPHS, ...PIXELS];
type Shape = (typeof SHAPES)[number];
const SPRITE_COUNT = SHAPES.length * COLOR_TOKENS.length;

type FallingFragment = {
  x: number;
  // Vertical position in document coordinates so every fragment falls to the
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
  shape: Shape;
  colorStep: number;
};

type StoredFragment = {
  x: number;
  y: number;
  rotation: number;
  shape: Shape;
  colorStep: number;
  size: number;
};

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function choose<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)];
}

function createSprite(shape: Shape, color: string, dpr: number) {
  const canvas = document.createElement("canvas");
  const [width, height] =
    typeof shape === "string" ? [GLYPH_SIZE, GLYPH_SIZE] : shape;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const context = canvas.getContext("2d");
  if (!context) return canvas;
  context.fillStyle = color;
  if (typeof shape === "string") {
    context.scale(dpr, dpr);
    context.font = GLYPH_FONT;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(shape, GLYPH_SIZE / 2, GLYPH_SIZE / 2);
  } else {
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  return canvas;
}

function drawFragment(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  rotation: number,
  shape: Shape,
  colorStep: number,
  sprites: Map<string, HTMLCanvasElement>,
  dpr: number,
  opacity = 1,
) {
  const sprite = sprites.get(`${shape}:${colorStep}`);
  if (!sprite) return;
  context.save();
  context.globalAlpha = opacity;
  context.imageSmoothingEnabled = typeof shape === "string";
  context.translate(Math.round(x * dpr) / dpr, Math.round(y * dpr) / dpr);
  context.rotate(rotation);
  const [width, height] =
    typeof shape === "string" ? [GLYPH_SIZE, GLYPH_SIZE] : shape;
  context.drawImage(sprite, -width / 2, -height / 2, width, height);
  context.restore();
}

export default function PetalClicks() {
  const airCanvasRef = useRef<HTMLCanvasElement>(null);
  const pileCanvasRef = useRef<HTMLCanvasElement>(null);
  const noteRef = useRef<HTMLParagraphElement>(null);
  const countTextRef = useRef<HTMLSpanElement>(null);
  const fragmentWordRef = useRef<HTMLSpanElement>(null);
  const displayedCountRef = useRef(0);
  const spawnedCountRef = useRef(0);
  const counterVisibleRef = useRef(false);
  const noteTweenRef = useRef<gsap.core.Tween | null>(null);
  const countTweenRef = useRef<gsap.core.Tween | null>(null);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [spawnedCount, setSpawnedCount] = useState(0);
  const [atBottom, setAtBottom] = useState(false);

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

    const falling: FallingFragment[] = [];
    const landed: StoredFragment[] = [];
    const pileDrawQueue: StoredFragment[] = [];
    const sprites = new Map<string, HTMLCanvasElement>();
    const pendingBursts: Array<{ x: number; y: number }> = [];
    let pileHeights: number[] = [];
    let width = 0;
    let height = 0;
    const pageRoot = pileCanvas.closest<HTMLElement>(".home-screen");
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
    let pendingSpriteRebuild = false;
    let idleHandle: number | ReturnType<typeof setTimeout> | null = null;
    let usingIdleCallback = false;
    let reducedQuality = false;
    let colors: string[] = [];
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

    const readThemeColors = () => {
      const styles = getComputedStyle(document.documentElement);
      colors = COLOR_TOKENS.map((token) =>
        styles.getPropertyValue(token).trim(),
      );
    };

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
      landed.forEach((fragment) => {
        drawFragment(
          pileContext,
          fragment.x,
          fragment.y,
          fragment.rotation,
          fragment.shape,
          fragment.colorStep,
          sprites,
          dpr,
          PILE_OPACITY,
        );
      });
    };

    const rebuildHeightMap = () => {
      const columns = Math.ceil(width / PILE_COLUMN_WIDTH);
      pileHeights = Array.from({ length: columns }, () => 0);
      const baseline = pileCanvasHeight - PILE_BASE_INSET;
      landed.forEach((fragment) => {
        const centerColumn = Math.floor(fragment.x / PILE_COLUMN_WIDTH);
        const heightAtFragment = Math.max(
          0,
          Math.min(
            maxPileHeight,
            baseline - fragment.y - fragment.size / 2 + PILE_STEP,
          ),
        );
        [-1, 0, 1].forEach((offset) => {
          const column = centerColumn + offset;
          if (column < 0 || column >= pileHeights.length) return;
          pileHeights[column] = Math.max(
            pileHeights[column],
            heightAtFragment * (offset === 0 ? 1 : 0.5),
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
      if (nextDpr !== dpr) {
        dpr = nextDpr;
        if (falling.length) {
          pendingSpriteRebuild = true;
        } else {
          if (idleHandle !== null) {
            if (usingIdleCallback)
              window.cancelIdleCallback(idleHandle as number);
            else
              globalThis.clearTimeout(
                idleHandle as ReturnType<typeof setTimeout>,
              );
            idleHandle = null;
          }
          sprites.clear();
          spritesReady = false;
        }
      }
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
      landed.forEach((fragment) => {
        fragment.x *= width / previousWidth;
        fragment.y += pileCanvasHeight - previousPileCanvasHeight;
      });
      rebuildHeightMap();
      drawStoredPile();
      pileDrawQueue.length = 0;
      if (!spritesReady && !falling.length) scheduleSpriteChunk();
    };

    const storeLanding = (
      x: number,
      length: number,
      source: FallingFragment,
      column: number,
    ) => {
      const baseY = pileCanvasHeight - PILE_BASE_INSET;
      const currentHeight = Math.min(maxPileHeight, pileHeights[column] ?? 0);
      const landY = Math.max(length / 2, baseY - currentHeight - length / 2);
      const stored: StoredFragment = {
        x,
        y: landY,
        rotation: randomBetween(-LANDING_TILT, LANDING_TILT),
        shape: source.shape,
        colorStep: source.colorStep,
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

    const scheduleSpriteChunk = () => {
      if (disposed || spritesReady || idleHandle !== null) return;
      if ("requestIdleCallback" in window) {
        usingIdleCallback = true;
        idleHandle = window.requestIdleCallback(
          (deadline) => {
            idleHandle = null;
            buildSpriteChunk(deadline);
          },
          { timeout: 500 },
        );
      } else {
        usingIdleCallback = false;
        idleHandle = globalThis.setTimeout(() => {
          idleHandle = null;
          buildSpriteChunk({
            timeRemaining: () => 8,
            didTimeout: true,
          } as IdleDeadline);
        }, 16);
      }
    };

    const buildSpriteChunk = (deadline?: IdleDeadline) => {
      if (disposed || spritesReady) return;
      let built = 0;
      while (
        built < SPRITES_PER_CHUNK &&
        sprites.size < SPRITE_COUNT &&
        (!deadline || deadline.timeRemaining() > 2 || deadline.didTimeout)
      ) {
        const index = sprites.size;
        const shape = SHAPES[Math.floor(index / colors.length)];
        const colorStep = index % colors.length;
        sprites.set(
          `${shape}:${colorStep}`,
          createSprite(shape, colors[colorStep], dpr),
        );
        built += 1;
      }
      if (sprites.size >= SPRITE_COUNT) {
        spritesReady = true;
        if (landed.length) drawStoredPile();
        pendingBursts.splice(0).forEach(({ x, y }) => spawnBurst(x, y));
      } else scheduleSpriteChunk();
    };

    const spawnBurst = (x: number, y: number) => {
      const scale = reducedQuality ? QUALITY_SCALE : 1;
      const amount = Math.max(1, Math.floor(settings.burst * scale));
      const aliveLimit = Math.floor(settings.maxAlive * scale);
      const spawnCount = Math.min(
        amount,
        Math.max(0, aliveLimit - falling.length),
      );
      const glyphCount = Math.round(spawnCount * GLYPH_SHARE);
      for (let index = 0; index < spawnCount; index += 1) {
        const direction = randomBetween(0, Math.PI * 2);
        const speed = randomBetween(...SPEED);
        const shape = index < glyphCount ? choose(GLYPHS) : choose(PIXELS);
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
          length: typeof shape === "string" ? GLYPH_SIZE : Math.max(...shape),
          shape,
          colorStep: Math.random() < ACCENT_CHANCE ? 1 : 0,
        });
      }
      spawnedCountRef.current += spawnCount;
      if (SHOW_PETAL_COUNTER) setSpawnedCount(spawnedCountRef.current);
      scheduleFrame();
    };

    const onDocumentClick = (event: MouseEvent) => {
      if (document.documentElement.dataset.themeTransitioning === "true")
        return;
      const now = performance.now();
      if (now - lastBurstAt < CLICK_INTERVAL) return;
      lastBurstAt = now;
      if (spritesReady) spawnBurst(event.clientX, event.clientY);
      else pendingBursts.push({ x: event.clientX, y: event.clientY });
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
        const fragment = falling[index];
        fragment.age += seconds;
        fragment.vx *= DRAG_PER_FRAME ** frameFactor;
        fragment.vy = Math.min(
          TERMINAL_FALL_PER_FRAME,
          fragment.vy * DRAG_PER_FRAME ** frameFactor +
            GRAVITY_PER_FRAME * frameFactor,
        );
        fragment.x += fragment.vx * frameFactor;
        fragment.y += fragment.vy * frameFactor;
        fragment.rotation += fragment.spin * frameFactor;

        if (
          fragment.x < -fragment.length ||
          fragment.x > width + fragment.length
        ) {
          falling.splice(index, 1);
          continue;
        }

        const sway =
          Math.sin(fragment.age * fragment.swayFrequency + fragment.phase) *
          fragment.swayAmplitude;
        const drawX = fragment.x + sway;
        const column = Math.max(
          0,
          Math.min(
            pileHeights.length - 1,
            Math.floor(drawX / PILE_COLUMN_WIDTH),
          ),
        );
        const pileHeight = Math.min(maxPileHeight, pileHeights[column] ?? 0);
        const pileTop = pageBottom - PILE_BASE_INSET - pileHeight;
        if (fragment.y + fragment.length / 2 >= pileTop) {
          storeLanding(drawX, fragment.length, fragment, column);
          falling.splice(index, 1);
          continue;
        }

        const screenY = fragment.y - window.scrollY;
        if (screenY < -fragment.length || screenY > height + fragment.length)
          continue;
        drawFragment(
          airContext,
          drawX,
          screenY,
          fragment.rotation,
          fragment.shape,
          fragment.colorStep,
          sprites,
          dpr,
        );
        const extent = fragment.length * 0.8 + 2;
        const bounds = {
          x: Math.max(0, drawX - extent),
          y: Math.max(0, fragment.y - window.scrollY - extent),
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
        const fragment = pileDrawQueue.shift();
        if (!fragment) break;
        drawFragment(
          pileContext,
          fragment.x,
          fragment.y,
          fragment.rotation,
          fragment.shape,
          fragment.colorStep,
          sprites,
          dpr,
          PILE_OPACITY,
        );
      }

      if (falling.length || pileDrawQueue.length) scheduleFrame();
      else {
        lastFrame = 0;
        if (pendingSpriteRebuild) {
          pendingSpriteRebuild = false;
          sprites.clear();
          spritesReady = false;
          scheduleSpriteChunk();
        }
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
    readThemeColors();
    const themeObserver = new MutationObserver(() => {
      readThemeColors();
      pendingBursts.length = 0;
      pileDrawQueue.length = 0;
      sprites.clear();
      spritesReady = false;
      airContext.clearRect(0, 0, width, height);
      pileContext.clearRect(0, 0, width, pileCanvasHeight);
      scheduleSpriteChunk();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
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
      if (idleHandle !== null) {
        if (usingIdleCallback) window.cancelIdleCallback(idleHandle as number);
        else
          globalThis.clearTimeout(idleHandle as ReturnType<typeof setTimeout>);
      }
      if (resizeTimer) clearTimeout(resizeTimer);
      document.removeEventListener("click", onDocumentClick);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      pageSizeObserver.disconnect();
      themeObserver.disconnect();
      falling.length = 0;
      landed.length = 0;
      pileDrawQueue.length = 0;
      sprites.clear();
      pendingBursts.length = 0;
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (!SHOW_PETAL_COUNTER) return;
    const note = noteRef.current;
    const countText = countTextRef.current;
    const fragmentWord = fragmentWordRef.current;
    if (!note || !countText || !fragmentWord) return;

    const countValue = { value: displayedCountRef.current };

    const setVisibility = () => {
      const shouldShow = !reducedMotion && atBottom && spawnedCount > 0;
      noteTweenRef.current?.kill();
      countTweenRef.current?.kill();

      if (!shouldShow) {
        const wasVisible = counterVisibleRef.current;
        counterVisibleRef.current = false;
        displayedCountRef.current = 0;
        countText.textContent = "0";
        if (wasVisible) {
          noteTweenRef.current = gsap.to(note, {
            autoAlpha: 0,
            y: 8,
            duration: 0.24,
            ease: "power1.out",
          });
        } else {
          gsap.set(note, { autoAlpha: 0, y: 8 });
        }
        return;
      }

      if (!counterVisibleRef.current) {
        displayedCountRef.current = 0;
        countText.textContent = "0";
        counterVisibleRef.current = true;
        noteTweenRef.current = gsap.to(note, {
          autoAlpha: 1,
          y: 0,
          duration: 0.28,
          ease: "power2.out",
        });
      }
      countValue.value = displayedCountRef.current;
      countTweenRef.current = gsap.to(countValue, {
        value: spawnedCount,
        duration: 1,
        ease: "power1.out",
        onUpdate: () => {
          displayedCountRef.current = Math.round(countValue.value);
          countText.textContent = String(displayedCountRef.current);
          fragmentWord.textContent =
            displayedCountRef.current === 1 ? "fragment" : "fragments";
        },
      });
    };

    setVisibility();
    return () => {
      noteTweenRef.current?.kill();
      countTweenRef.current?.kill();
    };
  }, [atBottom, reducedMotion, spawnedCount]);

  useEffect(() => {
    if (!SHOW_PETAL_COUNTER) return;
    if (reducedMotion) return;
    let frame = 0;
    const checkBottom = () => {
      frame = 0;
      const distanceToEnd =
        document.documentElement.scrollHeight -
        (window.scrollY + window.innerHeight);
      setAtBottom(distanceToEnd <= 120);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(checkBottom);
    };
    checkBottom();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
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
      {SHOW_PETAL_COUNTER && spawnedCount > 0 && (
        <p className="petal-clicks-counter" ref={noteRef}>
          You made <span ref={countTextRef}>0</span>{" "}
          <span ref={fragmentWordRef}>fragments</span> fall during your journey
          through this site.
        </p>
      )}
    </>
  );
}
