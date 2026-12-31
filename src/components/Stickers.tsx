"use client";

import Image from "next/image";
import { RotateCcw } from "lucide-react";
import { useEffect, useRef } from "react";
import { attachStickers } from "./stickerPhysics";
import "./stickers.css";

const names = ["Sleepy NightBreach robot", "Mint terminal", "Coffee mug"];

export function Stickers() {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (row.current) return attachStickers(row.current);
  }, []);
  return (
    <div className="stickers" role="group" aria-label="Play with stickers" ref={row}>
      {names.map((name, i) => (
        <button
          key={name}
          type="button"
          className="sticker"
          aria-label={name + " sticker"}
          aria-describedby="sticker-help"
          title="Drag and throw, or tap to bounce"
        >
          <span className="sticker-art">
            <Image src="/stickers.png" width={216} height={72} draggable={false} alt=""
              style={{ transform: "translateX(-" + (100 * i / 3) + "%)" }} />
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
