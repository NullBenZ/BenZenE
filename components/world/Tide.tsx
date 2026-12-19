import { useEffect, useRef, useState } from "react";

// Prototype data only. Each entry stays intact in the close-up.
const samples = [
  "salt air",
  "sea glass",
  "low tide",
  "driftwood",
  "sea foam",
  "moonrise",
];
const shape = [
  "11111 11111 11110 11111",
  "11111 11111 11111 11111",
  " 111   111  11 11 11   ",
  " 111   111  11 11 1111 ",
  " 111   111  11 11 11   ",
  " 111  11111 11111 11111",
  " 111  11111 11110 11111",
];

export default function Tide() {
  const target = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [close, setClose] = useState(false);
  useEffect(() => {
    const section = target.current!.closest("section")!;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setReady(entry.isIntersecting);
        if (!entry.isIntersecting) setClose(false);
      },
      { rootMargin: "60% 0px" },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="tide" ref={target}>
      <button
        type="button"
        aria-expanded={close}
        onClick={() => setClose(!close)}
      >
        {ready && !close && (
          <svg
            aria-label="Tide formed from demo words"
            role="img"
            viewBox="0 0 552 168"
          >
            {shape.flatMap((row, y) =>
              [...row].map((cell, x) => {
                if (cell !== "1") return null;
                const i = y * row.length + x;
                return (
                  <g key={i} transform={`translate(${24 * x} ${24 * y})`}>
                    <g
                      style={
                        {
                          "--dx": Math.round(Math.sin(i * 21) * 110) + "px",
                          "--dy": Math.round(Math.cos(i * 39) * 78) + "px",
                          "--lag": ((i * 31) % 270) + "ms",
                        } as React.CSSProperties
                      }
                    >
                      {[0, 1, 2].map((j) => (
                        <text
                          key={j}
                          x="0"
                          y={7 + 8 * j}
                          textLength="22"
                          lengthAdjust="spacingAndGlyphs"
                        >
                          {samples[(i * 3 + j) % samples.length]}
                        </text>
                      ))}
                    </g>
                  </g>
                );
              }),
            )}
          </svg>
        )}
        <span>Demo words · {close ? "Show shape" : "Read close up"}</span>
      </button>
      {close && (
        <div className="word-study" tabIndex={0}>
          {samples.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      )}
    </div>
  );
}
