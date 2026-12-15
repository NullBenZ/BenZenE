"use client";

import { Network } from "lucide-react";
import { useEffect, useRef } from "react";
import { skills } from "./skills";
import { player } from "./story/player";
import "./inventory.css";
import { PixelText } from "./PixelText";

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
            aria-label={item.name + (learning ? ", learning" : "")}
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
    observer.observe(canvas);
    motion.addEventListener("change", reset);
    panel.addEventListener("pointermove", follow);
    panel.addEventListener("pointerleave", neutral);
    return () => {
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
