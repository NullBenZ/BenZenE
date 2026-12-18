"use client";

import { Network } from "lucide-react";
import { useEffect, useRef } from "react";
import { skills } from "./skills";
import { player } from "./story/player";
import "./inventory.css";
import { PixelText } from "./PixelText";

function hideTip() {
  document
    .querySelector(".inventory-tip[data-open]")
    ?.removeAttribute("data-open");
}

function showTip(item: HTMLElement) {
  hideTip();
  const tip = item.querySelector<HTMLElement>(".inventory-tip")!;
  tip.dataset.open = "";
  tip.style.transform = "";
  const rect = tip.getBoundingClientRect();
  const x = Math.max(
    10 - rect.left,
    Math.min(0, document.documentElement.clientWidth - rect.right - 10),
  );
  const y =
    rect.top < 10 ? item.getBoundingClientRect().bottom + 5 - rect.top : 0;
  tip.style.transform = `translate(${x}px,${y}px)`;
}

function Slots({
  group,
  count,
  label,
}: {
  group: "main" | "crafting";
  count: number;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="inventory-slots">
      {Array.from({ length: count }, (_, i) => {
        const item = skills[group][i];
        if (!item) return <span key={i} aria-hidden="true" />;
        const learning = group === "crafting";
        return (
          <span
            key={item.name}
            className="inventory-item"
            role="img"
            tabIndex={0}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") showTip(e.currentTarget);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") hideTip();
            }}
            onFocus={(e) => showTip(e.currentTarget)}
            onClick={(e) => {
              e.currentTarget.focus({ preventScroll: true });
              showTip(e.currentTarget);
            }}
            onBlur={hideTip}
            aria-label={item.name + (learning ? ", Currently learning" : "")}
            style={{ color: item.color }}
          >
            {item.icon === "network" ? (
              <Network aria-hidden="true" />
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                <path d={item.icon.path} />
              </svg>
            )}
            <span
              className="inventory-tip"
              data-edge={i % 9 > 5 ? "end" : "start"}
              aria-hidden="true"
            >
              <PixelText text={item.name} />
              {learning && <small>Currently learning</small>}
            </span>
          </span>
        );
      })}
    </div>
  );
}

export default function Inventory() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const panel = canvas.parentElement!;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    let model: ReturnType<typeof player> | undefined;
    function follow(event: PointerEvent) {
      if (!motion.matches || event.pointerType !== "mouse" || !model) return;
      const box = canvas.getBoundingClientRect();
      model.look(
        (event.clientX - box.left - box.width / 2) / box.width,
        (event.clientY - box.top - box.height * 0.19) / box.height,
      );
    }
    const neutral = () => model?.look(0, 0);
    const reset = () => model?.reset();
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        const ctx = canvas.getContext("2d");
        if (ctx && !model) model = player(ctx, skills.skin);
      } else reset();
    });
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") hideTip();
    }
    document.addEventListener("keydown", escape);
    window.addEventListener("resize", hideTip);
    window.addEventListener("scroll", hideTip);
    observer.observe(canvas);
    motion.addEventListener("change", reset);
    panel.addEventListener("pointermove", follow);
    panel.addEventListener("pointerleave", neutral);
    return () => {
      document.removeEventListener("keydown", escape);
      window.removeEventListener("resize", hideTip);
      window.removeEventListener("scroll", hideTip);
      observer.disconnect();
      model?.dispose();
      motion.removeEventListener("change", reset);
      panel.removeEventListener("pointermove", follow);
      panel.removeEventListener("pointerleave", neutral);
    };
  }, []);
  return (
    <div className="inventory">
      <div className="inventory-panel">
        <canvas
          ref={ref}
          className="inventory-preview"
          width="196"
          height="280"
          aria-hidden="true"
        />
        <div className="inventory-craft">
          <Slots group="crafting" count={4} label="Currently learning" />
        </div>
        <div className="inventory-main">
          <Slots group="main" count={27} label="Skills" />
        </div>
      </div>
    </div>
  );
}
