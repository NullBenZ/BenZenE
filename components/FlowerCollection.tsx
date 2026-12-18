"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import {
  ENABLE_FLOWER_COLLECTION,
  ENABLE_WITHER_SECRET,
  flowerTiers,
  spritePath,
} from "./flowers";
import "./collection.css";

const ids = flowerTiers.flatMap((tier) => tier.flowers);
const key = "benzene-flowers";
const rose = "wither-rose";
const nameOf = (id: string) =>
  id.replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase());

function readIds(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (Array.isArray(value)) return ids.filter((id) => value.includes(id));
  } catch {
    /* Storage may be blocked or corrupt. */
  }
  return [];
}

function sprite(id: string) {
  return { backgroundImage: `url(${spritePath(id)})` };
}

export default function FlowerCollection() {
  const dialog = useRef<HTMLDialogElement>(null);
  const discoveries = useRef(new Set<string>());
  const [found, setFound] = useState<string[]>([]);
  const [label, setLabel] = useState("");
  const [achievement, setAchievement] = useState(false);
  useEffect(() => {
    if (!ENABLE_FLOWER_COLLECTION && !ENABLE_WITHER_SECRET) return;
    let timer: number | undefined;
    const known = discoveries.current;
    const sync = () => {
      for (const id of readIds()) known.add(id);
      if (dialog.current?.open) setFound([...known]);
    };
    const discover = (event: Event) => {
      const spawned = (event as CustomEvent<string[]>).detail;
      if (spawned.every((id) => known.has(id))) return;
      sync();
      const before = known.size;
      for (const id of spawned) {
        if (
          known.has(id) ||
          !ids.includes(id) ||
          (!ENABLE_FLOWER_COLLECTION && id !== rose)
        )
          continue;
        known.add(id);
        if (id === rose && ENABLE_WITHER_SECRET) {
          setAchievement(true);
          timer = window.setTimeout(() => setAchievement(false), 3800);
        }
      }
      if (known.size !== before) {
        try {
          localStorage.setItem(key, JSON.stringify([...known]));
        } catch {
          /* Keep discoveries in memory. */
        }
      }
    };
    sync();
    window.addEventListener("benzene-bloom", discover);
    window.addEventListener("storage", sync);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("benzene-bloom", discover);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return (
    <>
      {ENABLE_FLOWER_COLLECTION && (
        <>
          <button
            className="flower-open"
            aria-label="Flower collection"
            aria-haspopup="dialog"
            style={sprite("poppy")}
            onClick={() => {
              setFound([...discoveries.current]);
              dialog.current?.showModal();
            }}
          />
          <dialog
            ref={dialog}
            className="collection"
            aria-labelledby="collection-title"
            onClose={() => setLabel("")}
            onClick={(event) => {
              if (event.target === event.currentTarget) dialog.current?.close();
            }}
          >
            <div>
              <header>
                <h2 id="collection-title">Flowers</h2>
                <span>
                  {found.length} / {ids.length}
                </span>
                <button
                  aria-label="Close collection"
                  onClick={() => dialog.current?.close()}
                >
                  <X aria-hidden="true" />
                </button>
              </header>
              <ul>
                {ids.map((id) => {
                  const seen = found.includes(id);
                  const name = seen ? nameOf(id) : "Undiscovered";
                  return (
                    <li key={id}>
                      <span
                        role="img"
                        aria-label={name}
                        tabIndex={seen ? 0 : undefined}
                        style={sprite(id)}
                        onFocus={() => setLabel(name)}
                        onBlur={() => setLabel("")}
                        onPointerEnter={() => setLabel(name)}
                        onPointerLeave={() => setLabel("")}
                        onClick={() => setLabel(name)}
                      />
                    </li>
                  );
                })}
              </ul>
              <p>{label}</p>
            </div>
          </dialog>
        </>
      )}
      <div role="status">
        {achievement && (
          <div className="bloom-toast">
            <span aria-hidden="true" style={sprite(rose)} />
            <div>
              <strong>A Rare Bloom</strong>You found a Wither Rose.
            </div>
          </div>
        )}
      </div>
    </>
  );
}
