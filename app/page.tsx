"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { Network } from "lucide-react";
import {
  siC,
  siCplusplus,
  siCss,
  siGit,
  siHtml5,
  siJavascript,
  siLinux,
  siPython,
  siRust,
  type SimpleIcon,
} from "simple-icons";
import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";

const INK_CONFIG = {
  INK_DURATION: 5, // Seconds for the ink front to reach every corner.
  HERO_MORPH_DURATION: 0.8, // Seconds for the same image to settle into the dark hero.
  FRONT_WOBBLE: 0.9, // Maximum displacement from domain-warped noise.
  FINGER_STRENGTH: 0.18, // Radial streak depth.
  EDGE_SOFT: 0.01, // Base softness; fwidth adds pixel antialiasing.
  DROPLET_COUNT: 4, // Secondary blobs that merge into the main front.
  RESOLUTION_SCALE: 0.6, // Render scale before the browser upscales the canvas.
  FRONT_RANGE: 2.5, // Covers the 2.394 maximum field with a small edge-antialiasing margin.
} as const;

const INK_VERTEX_SHADER = `#version 300 es
in vec2 a_position;
out vec2 v_uv;
void main() { v_uv = a_position * 0.5 + 0.5; gl_Position = vec4(a_position, 0.0, 1.0); }
`;

const INK_FRAGMENT_SHADER = `#version 300 es
precision highp float;
uniform vec2 u_res;
uniform vec2 u_origin;
uniform float u_progress;
uniform vec3 u_color;
uniform float u_seed;
uniform float u_time;
uniform float u_droplet_count;
in vec2 v_uv;
out vec4 outColor;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v / 0.96875;
}
float fieldAt(vec2 px, float seed) {
  float scale = max(u_res.x, u_res.y);
  vec2 p = (px - u_origin) / scale;
  float farthest = max(max(length(vec2(0.0, 0.0) - u_origin), length(vec2(u_res.x, 0.0) - u_origin)),
    max(length(vec2(0.0, u_res.y) - u_origin), length(u_res - u_origin))) / scale;
  float d = length(p) / farthest;
  vec2 q = vec2(fbm(p * 2.2 + seed), fbm(p * 2.2 + 5.2 + seed));
  float n = fbm(p * 3.0 + 1.6 * q + u_time * 0.05 + seed);
  float field = d - (n - 0.5) * __FRONT_WOBBLE__;
  float angle = atan(p.y, p.x);
  field -= __FINGER_STRENGTH__ * fbm(vec2(angle * 7.0 + seed, d * 1.5)) * smoothstep(0.0, 0.5, d);
  return field;
}
float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}
void main() {
  vec2 px = vec2(v_uv.x, 1.0 - v_uv.y) * u_res;
  float field = fieldAt(px, u_seed);
  for (int i = 0; i < 4; i++) {
    if (float(i) >= u_droplet_count) break;
    float fi = float(i);
    vec2 rnd = vec2(hash(vec2(u_seed + fi * 13.7, 2.1)), hash(vec2(u_seed + fi * 7.3, 8.4)));
    vec2 center = u_origin + (rnd - 0.5) * u_res * 0.30;
    float drop = fieldAt(px + u_origin - center, u_seed + fi * 19.17);
    float offset = 0.06 + fi * 0.14 / max(u_droplet_count - 1.0, 1.0);
    drop += offset * __FRONT_RANGE__;
    field = smin(field, drop, 0.08);
  }
  float front = u_progress * __FRONT_RANGE__;
  float edge = max(__EDGE_SOFT__, fwidth(field));
  float mask = u_progress >= 1.0 ? 1.0 : smoothstep(field - edge, field + edge, front);
  float rim = smoothstep(0.0, edge * 2.0, front - field) *
    (1.0 - smoothstep(edge * 2.0, edge * 5.0, front - field));
  vec3 color = u_color * (1.0 - rim * 0.06);
  outColor = vec4(color * mask, mask);
}
`;

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Project = {
  name: string;
  url: string;
  description: string;
  image: {
    src: string;
    width: number;
    height: number;
    alt: string;
  };
};

const projects: Project[] = [
  {
    name: "Eidolon",
    url: "https://github.com/nullbenz/eidolon",
    description:
      "A safety layer for editing Linux config files. Edit a temporary copy, and Eidolon checks your changes against your real machine and shows a before and after view before anything is applied. Every finding is labeled verified, likely or unknown. Currently supports Hyprland.",
    image: {
      src: "/art/eidolon-cli.png",
      width: 1512,
      height: 785,
      alt: "Terminal showing Eidolon's command list, its setup checks passing, and a diff of a changed config",
    },
  },
];

type Skill = {
  name: string;
  icon: SimpleIcon | "network";
  learning?: boolean;
};

function subscribeToTheme(notify: () => void) {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function ThemeControls() {
  const dark = useSyncExternalStore(
    subscribeToTheme,
    () => document.documentElement.dataset.theme === "dark",
    () => false,
  );
  const [transitioning, setTransitioning] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const toggleRef = useRef<HTMLButtonElement>(null);
  const themeAssetsReadyRef = useRef<Promise<void>>(Promise.resolve());
  const darkArtMotionRef = useRef<{
    image: HTMLElement;
    parent: Node;
    nextSibling: Node | null;
    originalStyle: string | null;
    tween: gsap.core.Tween | null;
  } | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    const bodyFont = getComputedStyle(root).getPropertyValue("--font-body-family").trim();
    const monoFont = getComputedStyle(root).getPropertyValue("--font-mono-family").trim();
    const fontsReady = Promise.all([
      document.fonts.load(`400 16px ${bodyFont}`),
      document.fonts.load(`850 16px ${bodyFont}`),
      document.fonts.load(`400 16px ${monoFont}`),
    ]).then(() => undefined).catch(() => undefined);
    const artReady = [".hero-art-image-light", ".hero-art-image-dark"]
      .map((selector) => document.querySelector<HTMLImageElement>(selector))
      .filter((image): image is HTMLImageElement => Boolean(image))
      .map((image) => image.decode().catch(() => undefined));
    themeAssetsReadyRef.current = Promise.all([fontsReady, ...artReady]).then(() => undefined);
  }, []);

  const switchTheme = (event: MouseEvent<HTMLButtonElement>) => {
    if (transitioning) return;
    const darkArt = document.querySelector<HTMLImageElement>(".hero-art-image-dark");
    const interruptedArtMotion = darkArtMotionRef.current;
    if (interruptedArtMotion) {
      interruptedArtMotion.tween?.kill();
      interruptedArtMotion.parent.insertBefore(
        interruptedArtMotion.image,
        interruptedArtMotion.nextSibling?.parentNode === interruptedArtMotion.parent
          ? interruptedArtMotion.nextSibling
          : null,
      );
      if (interruptedArtMotion.originalStyle === null) interruptedArtMotion.image.removeAttribute("style");
      else interruptedArtMotion.image.setAttribute("style", interruptedArtMotion.originalStyle);
      darkArtMotionRef.current = null;
    }
    const nextDark = !dark;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    const button = event.currentTarget;
    const rect = button.getBoundingClientRect();
    const x = event.detail === 0 ? rect.left + rect.width / 2 : event.clientX;
    const y = event.detail === 0 ? rect.top + rect.height / 2 : event.clientY;
    setTransitioning(true);
    root.dataset.themeTransitioning = "true";
    setAnnouncement(nextDark ? "Dark mode on" : "Light mode on");

    const applyTheme = () => {
      const theme = nextDark ? "dark" : "light";
      root.dataset.theme = theme;
      try {
        localStorage.setItem("benzene-theme", theme);
      } catch {
        // Storage can be unavailable in private browsing.
      }
    };
    const applyThemeAtFullCover = () => {
      applyTheme();
      root.style.overflow = previousOverflow;
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      // Refresh scroll measurements after the covered page has been revealed.
      window.requestAnimationFrame(() => ScrollTrigger.refresh());
      root.style.overflow = "hidden";
    };
    const unlock = () => {
      root.style.overflow = previousOverflow;
      delete root.dataset.themeTransitioning;
      setTransitioning(false);
      window.requestAnimationFrame(() => toggleRef.current?.focus({ preventScroll: true }));
    };
    const crossfade = (duration: number) => {
      root.style.setProperty("--theme-fade-duration", `${duration}ms`);
      root.classList.add("theme-crossfade");
      void themeAssetsReadyRef.current.then(() => {
        applyTheme();
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        root.style.overflow = previousOverflow;
        window.setTimeout(() => {
          root.classList.remove("theme-crossfade");
          root.style.removeProperty("--theme-fade-duration");
          ScrollTrigger.refresh();
          delete root.dataset.themeTransitioning;
          setTransitioning(false);
        }, duration);
      });
    };
    if (reduced) {
      crossfade(200);
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.className = "ink-bleed-canvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.pointerEvents = "none";
    canvas.style.opacity = "1";
    const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) {
      crossfade(300);
      return;
    }
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error("Ink shader compilation failed:", gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };
    const vertex = compile(gl.VERTEX_SHADER, INK_VERTEX_SHADER);
    const fragment = compile(gl.FRAGMENT_SHADER, INK_FRAGMENT_SHADER
      .replace("__FRONT_WOBBLE__", String(INK_CONFIG.FRONT_WOBBLE))
      .replace("__FINGER_STRENGTH__", String(INK_CONFIG.FINGER_STRENGTH))
      .replace("__EDGE_SOFT__", String(INK_CONFIG.EDGE_SOFT))
      .replaceAll("__FRONT_RANGE__", String(INK_CONFIG.FRONT_RANGE)));
    const program = gl.createProgram();
    if (vertex && fragment && program) {
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
    }
    if (!vertex || !fragment || !program || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("Ink shader program could not be linked:", program ? gl.getProgramInfoLog(program) : "allocation failed");
      if (vertex) gl.deleteShader(vertex);
      if (fragment) gl.deleteShader(fragment);
      if (program) gl.deleteProgram(program);
      crossfade(300);
      return;
    }
    const buffer = gl.createBuffer();
    if (!buffer) {
      gl.deleteProgram(program); gl.deleteShader(vertex); gl.deleteShader(fragment);
      crossfade(300);
      return;
    }
    canvas.style.position = "fixed";
    canvas.style.inset = "0";
    canvas.style.width = "100vw";
    canvas.style.height = "100vh";
    canvas.style.height = "100svh";
    canvas.style.zIndex = "10003";
    document.body.appendChild(canvas);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const scale = INK_CONFIG.RESOLUTION_SCALE * dpr;
    const width = Math.max(1, Math.ceil(window.innerWidth * scale));
    const height = Math.max(1, Math.ceil(window.innerHeight * scale));
    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const loc = (name: string) => gl.getUniformLocation(program, name);
    const resLoc = loc("u_res"), originLoc = loc("u_origin"), progressLoc = loc("u_progress");
    const colorLoc = loc("u_color"), seedLoc = loc("u_seed"), timeLoc = loc("u_time"), dropsLoc = loc("u_droplet_count");
    const rgb = (color: string) => {
      const match = color.match(/^#([\da-f]{6})$/i);
      if (!match) return [0, 0, 0];
      const value = Number.parseInt(match[1], 16);
      return [(value >> 16) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
    };
    const targetColor = getComputedStyle(root).getPropertyValue(nextDark ? "--theme-dark-bg" : "--theme-light-bg").trim();
    const color = rgb(targetColor);
    const seed = Math.random() * 1000;
    let raf = 0;
    let disposed = false;
    const release = () => {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.remove();
      // DOM removal is the reveal. Defer GPU teardown so it cannot hold up
      // the browser's next paint after the completion callback.
      window.requestAnimationFrame(() => {
        gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vertex); gl.deleteShader(fragment);
        const ext = gl.getExtension("WEBGL_lose_context");
        ext?.loseContext();
      });
    };
    let transitionTween: gsap.core.Tween | undefined;
    const onContextLost = (lostEvent: Event) => {
      lostEvent.preventDefault();
      transitionTween?.kill();
      release();
      crossfade(300);
    };
    canvas.addEventListener("webglcontextlost", onContextLost);
    let startedAt = 0;
    const draw = (now: number, progress: number) => {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(resLoc, window.innerWidth, window.innerHeight);
      gl.uniform2f(originLoc, x, y);
      gl.uniform1f(progressLoc, progress);
      gl.uniform3f(colorLoc, color[0], color[1], color[2]);
      gl.uniform1f(seedLoc, seed);
      gl.uniform1f(timeLoc, (now - startedAt) / 1000);
      gl.uniform1f(dropsLoc, INK_CONFIG.DROPLET_COUNT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    root.style.overflow = "hidden";
    void themeAssetsReadyRef.current.then(() => {
      if (disposed) return;
      startedAt = performance.now();
      const ink = { progress: 0 };
      draw(startedAt, 0);
      const animate = () => { if (!disposed) raf = requestAnimationFrame((now) => { draw(now, ink.progress); animate(); }); };
      animate();
      transitionTween = gsap.to(ink, {
        progress: 1,
        duration: INK_CONFIG.INK_DURATION,
        ease: "none",
        onUpdate: () => draw(performance.now(), ink.progress),
        onComplete: () => {
          if (disposed) return;
          performance.mark("theme-ink-complete");
          draw(performance.now(), 1);
          applyThemeAtFullCover();

          let canvasGone = false;
          let imageSettled = !nextDark;
          const finish = () => {
            if (canvasGone && imageSettled) unlock();
          };

          if (nextDark && darkArt) {
            const slot = document.getElementById("hero-art-slot");
            if (slot) {
              const target = slot.getBoundingClientRect();
              const ratio = darkArt.naturalWidth && darkArt.naturalHeight
                ? darkArt.naturalWidth / darkArt.naturalHeight
                : 1085 / 1450;
              const startWidth = Math.min(window.innerWidth * 0.92, window.innerHeight * 0.78 * ratio);
              const startHeight = startWidth / ratio;
              const originalStyle = darkArt.getAttribute("style");
              const parent = darkArt.parentNode!;
              const motion = {
                image: darkArt,
                parent,
                nextSibling: darkArt.nextSibling,
                originalStyle,
                tween: null as gsap.core.Tween | null,
              };
              darkArtMotionRef.current = motion;
              document.body.appendChild(darkArt);
              gsap.set(darkArt, {
                position: "fixed",
                top: (window.innerHeight - startHeight) / 2,
                left: (window.innerWidth - startWidth) / 2,
                right: "auto",
                bottom: "auto",
                width: startWidth,
                height: startHeight,
                maxWidth: "none",
                maxHeight: "none",
                // Keep the opaque moving artwork beneath page content so its
                // 800ms travel cannot mask the website after the ink is gone.
                zIndex: 1,
                objectFit: "contain",
                visibility: "visible",
                opacity: 1,
                pointerEvents: "none",
              });
              motion.tween = gsap.to(darkArt, {
                top: target.top,
                left: target.left,
                width: target.width,
                height: target.height,
                duration: INK_CONFIG.HERO_MORPH_DURATION,
                ease: "power3.inOut",
                onComplete: () => {
                  parent.insertBefore(
                    darkArt,
                    motion.nextSibling?.parentNode === parent ? motion.nextSibling : null,
                  );
                  if (motion.originalStyle === null) darkArt.removeAttribute("style");
                  else darkArt.setAttribute("style", motion.originalStyle);
                  if (darkArtMotionRef.current === motion) darkArtMotionRef.current = null;
                  imageSettled = true;
                  finish();
                },
              });
            } else {
              imageSettled = true;
            }
          }

          // The site and decoded hero are already ready underneath the ink.
          // Removing the full-screen canvas here makes ink completion the reveal.
          release();
          performance.mark("theme-site-reveal");
          canvasGone = true;
          finish();
        },
      });
    });
  };

  return (
    <>
      <button
        type="button"
        className="theme-toggle"
        ref={toggleRef}
        aria-pressed={dark}
        aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
        onClick={switchTheme}
        disabled={transitioning}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M12 3a9 9 0 1 0 9 9h-9z" fill="currentColor" />
          <path d="M14 2.2v7.1h7.1A9.1 9.1 0 0 0 14 2.2z" fill="currentColor" />
        </svg>
      </button>
      <span className="visually-hidden" aria-live="polite" aria-atomic="true">{announcement}</span>
    </>
  );
}

const skills: Skill[] = [
  { name: "Git", icon: siGit },
  { name: "JavaScript", icon: siJavascript },
  { name: "Python", icon: siPython },
  { name: "Rust", icon: siRust, learning: true },
  { name: "C", icon: siC },
  { name: "C++", icon: siCplusplus },
  { name: "Linux", icon: siLinux },
  { name: "HTML", icon: siHtml5 },
  { name: "CSS", icon: siCss },
  { name: "Networking", icon: "network" },
];

function EidolonCard({ project }: { project: Project }) {
  return (
    <div className="eidolon-project">
      <div className="eidolon-project-card-column">
        <article className="eidolon-card">
          <Image
            src={project.image.src}
            alt={project.image.alt}
            fill
            sizes="(max-width: 767px) 100vw, 780px"
            loading="lazy"
            className="eidolon-card-image"
          />
        </article>
      </div>
      <div className="eidolon-project-details">
        <div className="eidolon-project-heading">
          <span className="eidolon-project-index" aria-hidden="true">
            01
          </span>
          <div className="eidolon-card-title-line">
            <h3 className="eidolon-card-title">{project.name}</h3>
            <a
              className="eidolon-card-github"
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Eidolon on GitHub"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                width="28"
                height="28"
                fill="currentColor"
              >
                <path d="M12 .297a12 12 0 0 0-3.794 23.4c.6.111.82-.261.82-.577v-2.234c-3.338.726-4.043-1.416-4.043-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.09-.745.083-.729.083-.729 1.205.084 1.84 1.237 1.84 1.237 1.07 1.834 2.807 1.304 3.492.997.108-.775.418-1.305.762-1.605-2.665-.304-5.467-1.332-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.536-1.524.117-3.176 0 0 1.008-.322 3.301 1.23a11.5 11.5 0 0 1 6.006 0c2.292-1.552 3.298-1.23 3.298-1.23.655 1.652.243 2.873.12 3.176.77.84 1.235 1.91 1.235 3.221 0 4.61-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.216.694.825.576A12.001 12.001 0 0 0 12 .297z" />
              </svg>
            </a>
          </div>
        </div>
        <p className="eidolon-project-description">{project.description}</p>
      </div>
    </div>
  );
}

export default function Home() {
  const pageRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const slotRef = useRef<HTMLSpanElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const titleLinkRef = useRef<HTMLAnchorElement>(null);
  const titleGroupRef = useRef<HTMLSpanElement>(null);
  const titlePeriodRef = useRef<HTMLSpanElement>(null);
  const heroIntroRef = useRef<HTMLParagraphElement>(null);
  useGSAP(
    () => {
      const page = pageRef.current;
      const header = headerRef.current;
      const slot = slotRef.current;
      const hero = heroRef.current;
      const heading = headingRef.current;
      const titleLink = titleLinkRef.current;
      const titleGroup = titleGroupRef.current;
      const titlePeriod = titlePeriodRef.current;
      const heroIntro = heroIntroRef.current;

      if (
        !page ||
        !header ||
        !slot ||
        !hero ||
        !heading ||
        !titleLink ||
        !titleGroup ||
        !titlePeriod ||
        !heroIntro
      ) {
        return;
      }

      let scrollTimeline: gsap.core.Timeline | undefined;
      let reducedScrollTrigger: ScrollTrigger | undefined;
      let copyCollisionTrigger: ScrollTrigger | undefined;
      let resizeObserver: ResizeObserver | undefined;
      let refreshFrame = 0;
      let titleIsFixed = false;
      let reducedMotionMode = false;
      let copyIsHidden = false;
      let disposed = false;
      let copyOpacityTween: gsap.core.Tween | undefined;

      const clearTitlePosition = () => {
        titleLink.style.position = "";
        titleLink.style.top = "";
        titleLink.style.left = "";
        titleLink.style.zIndex = "";
        titleIsFixed = false;
      };

      const fixTitle = (metrics: ReturnType<typeof measure>) => {
        const y = reducedMotionMode
          ? 0
          : Number(gsap.getProperty(titleLink, "y")) || 0;
        gsap.set(titleLink, {
          y,
          scale: metrics.targetScale,
          transformOrigin: "top left",
        });
        titleLink.style.position = "fixed";
        titleLink.style.top = `${metrics.targetDocumentTop - y}px`;
        titleLink.style.left = `${metrics.targetDocumentLeft}px`;
        titleLink.style.zIndex = "13";
        titleIsFixed = true;
      };

      const measure = () => {
        const wasFixed = titleIsFixed;
        const y = Number(gsap.getProperty(titleLink, "y")) || 0;
        const scale = Number(gsap.getProperty(titleLink, "scale")) || 1;
        const introY = Number(gsap.getProperty(heroIntro, "y")) || 0;

        if (wasFixed) clearTitlePosition();
        titleLink.style.transform = "none";
        titleLink.style.translate = "none";
        titleLink.style.rotate = "none";
        titleLink.style.scale = "none";
        gsap.set(titleLink, { clearProps: "transform" });
        gsap.set(heroIntro, { clearProps: "transform" });

        const titleRect = titleLink.getBoundingClientRect();
        const slotRect = slot.getBoundingClientRect();
        const heroRect = hero.getBoundingClientRect();
        const scrollY = window.scrollY;
        const scrollX = window.scrollX;
        const sourceDocumentTop = titleRect.top + scrollY;
        const targetDocumentLeft = slotRect.left + scrollX;
        const groupWidth = titleGroup.offsetWidth;
        const groupHeight = titleGroup.offsetHeight;
        const endScroll = heroRect.top + scrollY + heroRect.height * 0.6;
        const targetScale = groupWidth > 0 ? slotRect.width / groupWidth : 1;
        const targetDocumentTop =
          slotRect.top +
          scrollY +
          (slotRect.height - groupHeight * targetScale) / 2;
        const safeTargetScale = Math.max(targetScale, 0.001);
        titleGroup.style.setProperty(
          "--dock-inset-x",
          `${8 / safeTargetScale}px`,
        );
        titleGroup.style.setProperty(
          "--dock-inset-y",
          `${6 / safeTargetScale}px`,
        );
        titleGroup.style.setProperty(
          "--dock-border-width",
          `${1 / safeTargetScale}px`,
        );

        gsap.set(titleLink, { y, scale, transformOrigin: "top left" });
        gsap.set(heroIntro, { y: introY });

        if (wasFixed) {
          titleLink.style.position = "fixed";
          titleLink.style.top = `${targetDocumentTop - y}px`;
          titleLink.style.left = `${targetDocumentLeft}px`;
          titleLink.style.zIndex = "13";
          titleIsFixed = true;
        }

        return {
          sourceDocumentTop,
          targetDocumentLeft,
          targetDocumentTop,
          targetScale,
          endY: targetDocumentTop - (sourceDocumentTop - endScroll),
          currentY: targetDocumentTop - (sourceDocumentTop - scrollY),
        };
      };

      const dockTitle = () => {
        if (!titleIsFixed) fixTitle(measure());
      };

      const undockTitle = () => {
        if (titleIsFixed) clearTitlePosition();
      };

      const undockEverything = () => {
        clearTitlePosition();
        gsap.set(titleLink, { clearProps: "transform" });
        gsap.set(titlePeriod, { opacity: 1 });
        copyOpacityTween?.kill();
        gsap.set(heroIntro, { opacity: 1, clearProps: "transform" });
        gsap.set(titleGroup, { "--dock-pill-alpha": 0 });
        copyIsHidden = false;
      };

      const updateCopyCollision = () => {
        const titleRect = titleLink.getBoundingClientRect();
        const introRect = heroIntro.getBoundingClientRect();
        const horizontalOverlap =
          titleRect.left < introRect.right && titleRect.right > introRect.left;
        const nearVerticalOverlap =
          titleRect.bottom + 8 > introRect.top &&
          titleRect.top < introRect.bottom + 8;
        const shouldHide = horizontalOverlap && nearVerticalOverlap;

        if (shouldHide === copyIsHidden) return;
        copyIsHidden = shouldHide;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          gsap.set(heroIntro, { opacity: shouldHide ? 0 : 1 });
        } else {
          copyOpacityTween?.kill();
          copyOpacityTween = gsap.to(heroIntro, {
            opacity: shouldHide ? 0 : 1,
            duration: 0.1,
            ease: "power1.out",
          });
        }
      };

      const refreshMeasurements = () => {
        const restoreTitle = titleIsFixed;
        if (restoreTitle) clearTitlePosition();
        ScrollTrigger.refresh();
        const metrics = measure();
        if (restoreTitle) fixTitle(metrics);
        updateCopyCollision();
      };

      const installAnimations = () => {
        scrollTimeline?.scrollTrigger?.kill();
        scrollTimeline?.kill();
        reducedScrollTrigger?.kill();
        copyCollisionTrigger?.kill();
        undockEverything();

        const reduceMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        reducedMotionMode = reduceMotion;

        copyIsHidden = false;
        copyCollisionTrigger = ScrollTrigger.create({
          trigger: heroIntro,
          start: "top bottom",
          end: "bottom top",
          onEnter: updateCopyCollision,
          onEnterBack: updateCopyCollision,
          onUpdate: updateCopyCollision,
          onLeave: updateCopyCollision,
          onLeaveBack: updateCopyCollision,
        });

        if (reduceMotion) {
          reducedScrollTrigger = ScrollTrigger.create({
            trigger: hero,
            start: "bottom top",
            onEnter: () => {
              const metrics = measure();
              fixTitle(metrics);
              gsap.set(titlePeriod, { opacity: 0 });
              gsap.set(titleGroup, { "--dock-pill-alpha": 1 });
            },
            onLeaveBack: undockEverything,
          });
          return;
        }

        gsap.fromTo(
          heroIntro,
          { y: 12 },
          {
            y: 0,
            duration: 0.7,
        ease: "none",
            delay: 0.12,
          },
        );
        gsap.fromTo(
          ".hero-art-image-light",
          { opacity: 0 },
          { opacity: 1, duration: 1.2, ease: "sine.out", delay: 0.35 },
        );
        gsap.utils
          .toArray<HTMLElement>(".section-reveal", page)
          .forEach((section) => {
            if (section.classList.contains("skills-section")) {
              const tiles = gsap.utils.toArray<HTMLElement>(
                ".skill-tile",
                section,
              );
              gsap.fromTo(
                tiles,
                { opacity: 0, y: 18 },
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.7,
                  stagger: 0.05,
                  ease: "power2.out",
                  scrollTrigger: {
                    trigger: section,
                    start: "clamp(top 82%)",
                    once: true,
                  },
                },
              );
              return;
            }

            gsap.fromTo(
              section,
              { opacity: 0, y: 18 },
              {
                opacity: 1,
                y: 0,
                duration: 0.7,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: section,
                  start: "clamp(top 82%)",
                  once: true,
                },
              },
            );
          });

        scrollTimeline = gsap.timeline({
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: () =>
              `+=${Math.round(hero.getBoundingClientRect().height * 0.6)}`,
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: updateCopyCollision,
            onLeave: dockTitle,
            onEnterBack: undockTitle,
            onLeaveBack: undockEverything,
          },
        });

        scrollTimeline
          .to(
            titleLink,
            {
              y: () => measure().endY,
              scale: () => measure().targetScale,
              duration: 1,
              ease: "none",
              transformOrigin: "top left",
            },
            0,
          )
          .to(titlePeriod, { opacity: 0, duration: 0.42, ease: "none" }, 0.48)
          .to(
            titleGroup,
            { "--dock-pill-alpha": 1, duration: 0.3, ease: "none" },
            0.7,
          );
      };

      const onMotionPreferenceChange = () => {
        installAnimations();
        ScrollTrigger.refresh();
      };

      const onResize = () => {
        if (refreshFrame) window.cancelAnimationFrame(refreshFrame);
        refreshFrame = window.requestAnimationFrame(refreshMeasurements);
      };

      const onScroll = () => updateCopyCollision();

      const initialize = async () => {
        await document.fonts.ready;
        if (disposed) return;

        installAnimations();
        ScrollTrigger.refresh();

        resizeObserver = new ResizeObserver(onResize);
        resizeObserver.observe(header);
        resizeObserver.observe(slot);
        resizeObserver.observe(heading);
        resizeObserver.observe(titleGroup);
        resizeObserver.observe(hero);
        window.addEventListener("resize", onResize);
        window.addEventListener("scroll", onScroll, { passive: true });
        window
          .matchMedia("(prefers-reduced-motion: reduce)")
          .addEventListener("change", onMotionPreferenceChange);
        document.fonts.addEventListener("loadingdone", onResize);
      };

      void initialize();

      return () => {
        disposed = true;
        if (refreshFrame) window.cancelAnimationFrame(refreshFrame);
        resizeObserver?.disconnect();
        window.removeEventListener("resize", onResize);
        window.removeEventListener("scroll", onScroll);
        window
          .matchMedia("(prefers-reduced-motion: reduce)")
          .removeEventListener("change", onMotionPreferenceChange);
        document.fonts.removeEventListener("loadingdone", onResize);
        scrollTimeline?.scrollTrigger?.kill();
        scrollTimeline?.kill();
        reducedScrollTrigger?.kill();
        copyCollisionTrigger?.kill();
        undockEverything();
      };
    },
    { scope: pageRef },
  );

  return (
    <main className="home-screen" ref={pageRef}>
      <header className="site-header" ref={headerRef}>
        <span className="dock-slot" aria-hidden="true" ref={slotRef} />
      </header>

      <section
        className="hero"
        id="top"
        aria-labelledby="hero-title"
        ref={heroRef}
      >
        <div className="hero-copy">
          <h1 id="hero-title" ref={headingRef}>
            <a
              className="hero-title-link"
              href="#top"
              aria-label="Shakti"
              ref={titleLinkRef}
            >
              <span className="hero-title-primary" ref={titleGroupRef}>
                <span className="hero-title-name">Shakti</span>
              </span>
              <span
                className="hero-title-period"
                aria-hidden="true"
                ref={titlePeriodRef}
              >
                .
              </span>
            </a>
          </h1>
          <p className="hero-intro" ref={heroIntroRef}>
            Somewhere between building and breaking things.
          </p>
        </div>

        <figure className="city-art" id="hero-art-slot" aria-hidden="true">
          <Image
            src="/art/shakti-hero.png"
            alt=""
            fill
            priority
            sizes="100vw"
            className="hero-art-image hero-art-image-light"
            unoptimized
          />
          <Image
            src="/art/dark/luffy.png"
            alt=""
            fill
            priority
            sizes="100vw"
            className="hero-art-image hero-art-image-dark"
            unoptimized
          />
        </figure>
      </section>

      <section
        className="editorial-section about-section section-reveal"
        id="about"
        aria-labelledby="about-title"
      >
        <div className="section-heading">
          <h2 id="about-title">About</h2>
        </div>
        <div className="about-layout section-content">
          <blockquote className="about-quote">
            <p>
              I wanted to understand <em>how things break</em>, so I could learn how to
              fix them and make them even better.
            </p>
          </blockquote>
          <div className="about-copy">
            <p>
              My name is Shakti Singh. I&apos;m 20. I like to understand the
              concept behind how something works and how I can break it, and
              that is how I got into the field of cybersecurity. I like all
              kinds of music, and anime and drawing are my hobbies.
            </p>
          </div>
        </div>
      </section>

      <section
        className="editorial-section projects-section section-reveal"
        id="projects"
        aria-labelledby="projects-title"
      >
        <div className="section-heading">
          <h2 id="projects-title">Projects</h2>
        </div>
        <div className="section-content">
          {projects.map((project) => (
            <EidolonCard key={project.name} project={project} />
          ))}
        </div>
      </section>

      <section
        className="editorial-section skills-section section-reveal"
        id="skills"
        aria-labelledby="skills-title"
      >
        <div className="section-heading">
          <h2 id="skills-title">Skills</h2>
        </div>
        <div className="section-content skills-content">
          <ul className="skills-grid">
            {skills.map((skill) => (
              <li className="skill-tile" key={skill.name}>
                {skill.learning && (
                  <span className="skill-learning">learning</span>
                )}
                {skill.icon === "network" ? (
                  <Network
                    className="skill-icon"
                    width={36}
                    height={36}
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    focusable="false"
                  />
                ) : (
                  <svg
                    className="skill-icon"
                    width={36}
                    height={36}
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path d={skill.icon.path} />
                  </svg>
                )}
                <span className="skill-name">{skill.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        className="editorial-section contact-section section-reveal"
        id="contact"
        aria-labelledby="contact-title"
      >
        <div className="section-heading">
          <h2 id="contact-title">Contact</h2>
        </div>
      </section>

      <footer className="site-footer" id="page-end"></footer>
      {/* PetalClicks stays unmounted until the particle system is repurposed. */}
      <ThemeControls />
    </main>
  );
}
