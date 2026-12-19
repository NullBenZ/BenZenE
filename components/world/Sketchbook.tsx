import { useEffect, useRef } from "react";
import { drawLeaf, rows, learning } from "./ink";

function Leaf({ side }: { side: number }) {
  const paper = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const context = paper.current?.getContext("2d");
    if (context) {
      drawLeaf(context, side);
      context.canvas.dataset.ink = "ready";
    }
  }, [side]);
  return (
    <div className="leaf">
      <canvas ref={paper} width={1200} height={1620} aria-hidden />
      <ul>
        {rows[side].map(({ name, y }) => (
          <li
            key={name}
            tabIndex={0}
            style={{
              top: (y - 18) / 8.1 + "%",
              width: (name.length * 32 + 115) / 6 + "%",
            }}
          >
            <span>
              {name}
              {learning.includes(name) ? " — learning" : ""}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
export default function Sketchbook() {
  return (
    <div className="sketchbook">
      <h2 className="visually-hidden">Skills</h2>
      <Leaf side={0} />
      <Leaf side={1} />
    </div>
  );
}
