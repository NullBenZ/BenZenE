"use client";
import { useEffect, useState } from "react";
import { printSettings, path, sections, stops } from "./path";
function control(key: string, value: boolean | number) {
  window.dispatchEvent(
    new CustomEvent("benzene:control", { detail: { [key]: value } }),
  );
}
function Debug() {
  const [v, set] = useState(0),
    [night, dark] = useState(false);
  useEffect(() => {
    const update = () => {
      set(scrollY / innerHeight);
      dark(document.documentElement.dataset.theme === "dark");
    };
    const obs = new MutationObserver(update);
    obs.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    update();
    window.addEventListener("scroll", update);
    return () => {
      obs.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, []);
  const i = Math.max(
      0,
      stops.findLastIndex((s) => s <= v + 0.001),
    ),
    len = (stops[i + 1] ?? stops[i] + 1) - stops[i];
  const go = (u: number) => scrollTo(0, innerHeight * u);
  return (
    <details className="camera-tools">
      <summary>Camera</summary>
      <button
        onClick={() =>
          document.querySelector<HTMLButtonElement>(".theme-toggle")?.click()
        }
      >
        Day / night
      </button>
      <label>
        Journey
        <input
          type="range"
          min={0}
          max={stops[stops.length - 1]}
          step={0.001}
          value={v}
          onChange={(e) => go(+e.target.value)}
        />
      </label>
      <label>
        {sections[i]}
        <input
          type="range"
          max={1}
          step={0.001}
          value={(v - stops[i]) / len}
          onChange={(e) => go(stops[i] + len * +e.target.value)}
        />
      </label>
      <select
        aria-label="Anchor"
        value=""
        onChange={(e) => {
          const p = +e.target.value;
          let a = 0,
            b = stops[stops.length - 1];
          if (Number.isInteger(p)) return go(stops[p]);
          for (let j = 0; j < 22; j++) {
            const mid = (a + b) / 2;
            if (progress(mid) < p) a = mid;
            else b = mid;
          }
          go(b);
        }}
      >
        <option value="" disabled>
          Anchor
        </option>
        {path(night, false).map(([name, p]) => (
          <option key={name} value={p}>
            {name}
          </option>
        ))}
      </select>
      {["outlines", "dots", "ambient", "ui"].map((k) => (
        <label key={k}>
          <input
            type="checkbox"
            defaultChecked
            onChange={(e) => control(k, e.target.checked)}
          />
          {k}
        </label>
      ))}
      <select
        aria-label="Quality"
        onChange={(e) => control("quality", +e.target.value)}
      >
        <option value="0">Auto DPR</option>
        <option value=".7">Low</option>
        <option value="1">1×</option>
        <option value="1.5">1.5×</option>
      </select>
      {(
        [
          ["density", "Pixel density", 0.5, 1.5, 0.05],
          ["dither", "Dither", 0, 1, 0.02],
          ["width", "Ink width", 0.5, 3, 0.1],
          ["grain", "Grain", 0, 0.06, 0.002],
          ["contrast", "Contrast", 0.75, 1.5, 0.01],
          ["levels", "Colour steps", 8, 96, 1],
        ] as const
      ).map(([k, title, min, max, step]) => (
        <label key={k}>
          {title}
          <input
            type="range"
            defaultValue={printSettings[k]}
            min={min}
            max={max}
            step={step}
            onChange={(e) => control(k, +e.target.value)}
          />
        </label>
      ))}
      <pre id="render-stats" />
    </details>
  );
}
import { progress } from "./path";

export default process.env.NODE_ENV === "development"
  ? Debug
  : function DisabledCameraTools() {
      return null;
    };
