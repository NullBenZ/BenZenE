"use client";
import { useState, useEffect, useRef, type ReactNode } from "react";
import Image from "next/image";
import { ThemeControls, projects } from "../../app/previous";
import Sketchbook from "./Sketchbook";
import Tide from "./Tide";
import { contacts } from "../contacts";
import { phase } from "../story/portrait";
import { progress, sections, settings, stops } from "./path";
import "./world.css";

// Letter drawings share a baseline, but keep their own side bearings.
const glyphs = [
  [
    87,
    "M78 21Q59 8 32 16Q7 23 9 44Q8 62 39 66Q60 70 47 77Q31 84 11 71L5 90Q33 106 61 96Q87 86 77 64Q73 53 42 48Q23 43 39 36Q53 32 71 41Z",
  ],
  [
    72,
    "M9 13L32 9L29 47Q61 27 66 54Q69 68 65 98L43 99L44 65Q43 57 30 67L28 99L6 98Z",
  ],
  [
    73,
    "M66 44L64 96L45 99L42 92Q23 106 10 91Q-3 72 13 53Q24 39 44 46L46 41ZM43 63Q29 56 26 74Q27 86 41 77Z",
  ],
  [73, "M8 11L30 14L29 58L49 38L67 49L46 69L69 92L46 101L28 78L27 99L5 98Z"],
  [
    53,
    "M14 29L36 26L35 45L49 44L48 62L35 63L35 78Q36 85 48 78L50 96Q10 110 13 79L13 63L3 63L4 46L14 46Z",
  ],
  [
    34,
    "M6 47L29 44L27 98L5 99ZM5 28Q4 15 18 15Q32 15 31 28Q31 40 17 40Q5 40 5 28Z",
  ],
  [35, "M3 87Q3 74 17 74Q33 74 31 87Q30 100 16 100Q2 100 3 87Z"],
] as const;
function Word() {
  return (
    <h1 aria-label="Shakti." className="mast">
      {glyphs.map(([width, d], i) => (
        <button
          key={i}
          data-letter=""
          aria-label={"Pop " + "Shakti."[i]}
          style={{ width: (width / 427) * 100 + "%" }}
          onClick={(e) => {
            const b = e.currentTarget;
            if (b.dataset.popping || window.scrollY > 2) {
              e.preventDefault();
              return;
            }
            b.dataset.popping = "true";
            const id = setTimeout(() => {
              delete b.dataset.popping;
              delete b.dataset.timer;
              if (!matchMedia("(prefers-reduced-motion:reduce)").matches)
                b.animate(
                  [
                    { transform: "scale(.1)" },
                    { transform: "scale(1.14)", offset: 0.68 },
                    { transform: "scale(1)" },
                  ],
                  { duration: 335, easing: "ease-out" },
                );
            }, settings.pop);
            b.dataset.timer = String(id);
          }}
        >
          <svg aria-hidden viewBox={"0 0 " + width + " 114"}>
            <path d={d} strokeWidth="16" className="base" />
            <path d={d} strokeWidth="10" className="sticker" />
            <path d={d} fillRule="evenodd" />
          </svg>
        </button>
      ))}
    </h1>
  );
}
const education = {
  name: "Shakti Singh",
  course: "B.Tech Computer Science and Engineering",
  school: "SRM University–AP",
};
function Noticeboard() {
  const [close, set] = useState(false);
  useEffect(() => {
    const reset = () => set(false);
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") reset();
    };
    window.addEventListener("scroll", reset);
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("scroll", reset);
      window.removeEventListener("keydown", escape);
    };
  }, []);
  return (
    <div className="board">
      <h2 className="visually-hidden">Noticeboard</h2>
      <button
        className="document"
        aria-pressed={close}
        onClick={() => set(!close)}
      >
        <small>EDUCATION</small>
        <strong>{education.name}</strong>
        <span>{education.course}</span>
        <b>{education.school}</b>
      </button>
    </div>
  );
}
export default function Journey({ children }: { children?: ReactNode }) {
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = main.current!,
      canvas = root.querySelector("canvas.world-view")!,
      motion = matchMedia("(prefers-reduced-motion: reduce)");
    const pages = sections.map((name) => document.getElementById(name)!);
    const mast = root.querySelector<HTMLElement>(".mast")!,
      letters = Array.from(mast.querySelectorAll("button"));
    const home = root.querySelector<HTMLElement>(".word-home")!;
    let world: ReturnType<typeof import("./engine").engine> | undefined,
      alive = true,
      version = 0;
    function reset() {
      for (const b of letters) {
        clearTimeout(Number(b.dataset.timer));
        delete b.dataset.popping;
        delete b.dataset.timer;
        b.getAnimations().forEach((a) => a.cancel());
      }
    }
    let docked = false;
    function update() {
      const unit = pages[0].offsetHeight / stops[1],
        v = scrollY / unit,
        p = progress(v);
      const dock = phase(v, 0, 0.42);
      if (!docked && dock > 0) reset();
      docked = dock > 0;
      home.hidden = !docked;
      mast.style.visibility = docked ? "hidden" : "";
      const title = docked ? home : mast;
      const w = mast.offsetWidth;
      title.style.transform =
        "translate(" +
        (innerWidth / 2 - w / 2 + (19 - innerWidth / 2 + w / 2) * dock) +
        "px," +
        ((innerHeight * 0.302 - w * 0.152) * (1 - dock) + 12 * dock) +
        "px) scale(" +
        (1 - dock + dock * Math.min(1, 112 / w)) +
        ")";
      const turn = phase(v - stops[2], 1.14, 1.67);
      const book = root.querySelector<HTMLElement>(".sketchbook")!;
      book.dataset.page = turn >= 0.5 ? "1" : "0";
      world?.update(p, turn);
      pages.forEach((page, i) => {
        const layer = page.firstElementChild as HTMLElement;
        const opacity =
          1 -
          phase(
            Math.abs(i - p),
            0.028,
            i === 0 ? 0.117 : i === 2 ? 0.035 : 0.145,
          );
        layer.style.setProperty("--presence", String(opacity));
        layer.inert = opacity < 0.52 && root.classList.contains("moving");
      });
    }
    function fail() {
      world?.destroy();
      world = undefined;
      root.classList.remove("moving");
      update();
    }
    async function start() {
      const n = ++version;
      fail();
      if (motion.matches) return;
      try {
        const { engine } = await import("./engine");
        if (!alive || version !== n) return;
        world = engine(canvas as HTMLCanvasElement);
        root.classList.add("moving");
        const anchor = location.hash.slice(1);
        if (
          sections.includes(anchor) &&
          scrollY <= pages[sections.indexOf(anchor)].offsetTop
        )
          document.getElementById(anchor)?.scrollIntoView();
        update();
        world.paint();
      } catch {
        fail();
      }
    }
    function control(e: Event) {
      const detail = (e as CustomEvent).detail;
      if (detail.dots !== undefined)
        root.classList.toggle("no-dots", !detail.dots);
      if (detail.ui !== undefined) root.classList.toggle("clean", !detail.ui);
      if (world) {
        Object.assign(world.state, detail);
        world.resize();
        world.paint();
      }
    }
    const theme = () => world?.paint();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("benzene:theme", theme);
    window.addEventListener("benzene:lamp", theme);
    if (process.env.NODE_ENV === "development")
      window.addEventListener("benzene:control", control);
    window.addEventListener("benzene:quality", control);
    canvas.addEventListener("webglcontextlost", fail);
    motion.addEventListener("change", start);
    void start();
    return () => {
      alive = false;
      world?.destroy();
      reset();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("benzene:theme", theme);
      window.removeEventListener("benzene:lamp", theme);
      if (process.env.NODE_ENV === "development")
        window.removeEventListener("benzene:control", control);
      motion.removeEventListener("change", start);
      window.removeEventListener("benzene:quality", control);
      canvas.removeEventListener("webglcontextlost", fail);
    };
  }, []);
  return (
    <main
      ref={main}
      className="journey"
      style={{ "--dots": settings.dots + "px" } as React.CSSProperties}
    >
      <canvas aria-hidden className="world-view" />
      <div className="world-paper" aria-hidden />
      <ThemeControls />
      <button
        className="economy"
        aria-label="Low detail mode"
        aria-pressed="false"
        onClick={(e) => {
          const on = e.currentTarget.getAttribute("aria-pressed") !== "true";
          e.currentTarget.setAttribute("aria-pressed", String(on));
          window.dispatchEvent(
            new CustomEvent("benzene:quality", {
              detail: { quality: on ? 0.4 : 0 },
            }),
          );
        }}
      >
        ◩
      </button>
      <Word />
      <a
        href="#hero"
        hidden
        className="word-home"
        aria-label="Shakti. Return home"
      >
        {glyphs.map(([width, d], i) => (
          <svg
            key={i}
            style={{ width: (width / 427) * 100 + "%" }}
            aria-hidden
            viewBox={"0 0 " + width + " 114"}
          >
            <path d={d} strokeWidth="16" className="base" />
            <path d={d} strokeWidth="10" className="sticker" />
            <path d={d} fillRule="evenodd" />
          </svg>
        ))}
      </a>
      <nav aria-label="Sections" className="jump">
        {sections.map((n) => (
          <a key={n} href={"#" + n}>
            {n}
          </a>
        ))}
      </nav>
      {sections.map((name, i) => (
        <section
          key={name}
          id={name}
          aria-label={name}
          style={
            {
              "--length": (stops[i + 1] || stops[i] + 1) - stops[i],
            } as React.CSSProperties
          }
        >
          <div className="reading">
            {i === 0 && (
              <>
                <p className="slogan">
                  Somewhere between building and breaking things.
                </p>
                <a
                  href="#about"
                  className="descend"
                  aria-label="Scroll to About"
                >
                  <svg viewBox="0 0 32 24" width="32">
                    <path
                      d="M4 5L16 16 28 5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                  </svg>
                </a>
              </>
            )}
            {i === 1 && (
              <>
                <div className="lamp-scene">
                  <button
                    className="lamp"
                    type="button"
                    aria-label="Desk lamp"
                    aria-pressed="true"
                    onClick={(e) => {
                      const button = e.currentTarget;
                      button.setAttribute(
                        "aria-pressed",
                        String(button.getAttribute("aria-pressed") !== "true"),
                      );
                      window.dispatchEvent(new Event("benzene:lamp"));
                    }}
                  >
                    <span aria-hidden>Desk lamp</span>
                  </button>
                </div>
                <div className="bio">
                  <h2>About</h2>
                  <blockquote>
                    I wanted to understand <em>how things break</em>, so I could
                    learn how to fix them and make them even better.
                  </blockquote>
                  <p>
                    My name is Shakti Singh. I&apos;m 20. I like to understand
                    the concept behind how something works and how I can break
                    it, and that is how I got into the field of cybersecurity. I
                    like all kinds of music, and anime and drawing are my
                    hobbies.
                  </p>
                </div>
              </>
            )}
            {i === 2 && <Sketchbook />}
            {i === 3 && <Noticeboard />}
            {i === 4 && (
              <div className="work">
                <div className="desktop">
                  <span>◆　1　 2　 3</span> shakti@linux
                </div>
                <div className="tabs">
                  <span>◈　Eidolon</span>
                </div>
                <div className="address">⌂　 ~/projects/eidolon</div>
                <h2 className="visually-hidden">Projects</h2>
                {projects.map((project) => (
                  <article key={project.url}>
                    <Image
                      loading="eager"
                      unoptimized
                      src={project.image.src}
                      alt={project.image.alt}
                      width={1512}
                      height={785}
                    />
                    <div>
                      <h3>{project.name}</h3>
                      <p>{project.description}</p>
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        GitHub ↗
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}
            {i === 5 && (
              <footer className="ending">
                <h2>Contact</h2>
                <Tide />
                <address>
                  {Object.entries(contacts).map(
                    ([label, url]) =>
                      url && (
                        <a
                          key={label}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {label}
                        </a>
                      ),
                  )}
                </address>
                <a href="#hero">Back to top</a>
              </footer>
            )}
          </div>
        </section>
      ))}

      {children}
    </main>
  );
}
