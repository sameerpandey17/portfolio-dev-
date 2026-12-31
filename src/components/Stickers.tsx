"use client";

import Image from "next/image";
import { RotateCcw } from "lucide-react";
import { useEffect, useRef } from "react";
import { attachStickers } from "./stickerPhysics";
import "./stickers.css";

const stickers = [
  { id: "robot", name: "Sleepy NightBreach robot", slot: 0 },
  { id: "terminal", name: "Mint terminal", slot: 1 },
  { id: "coffee", name: "Coffee mug", slot: 2 },
  { id: "camera", name: "VisionLink camera", slot: 4 },
  { id: "carrot", name: "NutriSync runner", slot: 3 },
  { id: "plane", name: "Paper plane", slot: 5 },
];

export function Stickers() {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (row.current) return attachStickers(row.current);
  }, []);
  return (
    <div id="stickers" className="stickers" role="group" aria-label="Play with stickers" ref={row}>
      {stickers.map(({ id, name, slot }) => (
        <button
          key={id}
          data-design={id}
          type="button"
          className="sticker"
          aria-label={name + " sticker"}
          aria-describedby="sticker-help"
          title="Drag and throw, or tap to bounce"
        >
          <span className="sticker-art">
            <Image src={slot < 3 ? "/stickers.png" : "/stickers-more.png"}
              width={216} height={72} draggable={false} alt=""
              style={{ transform: "translateX(-" + (100 * (slot % 3) / 3) + "%)" }} />
          </span>
        </button>
      ))}
      <span hidden id="sticker-help">Drag to throw, use the arrow keys to move, or press Enter to toss. Escape resets the stickers.</span>
      <button type="button" className="reset-stickers" aria-label="Reset stickers" hidden>
        <RotateCcw size={13} /> Reset
      </button>
    </div>
  );
}
