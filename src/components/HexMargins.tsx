"use client";

import { useEffect, useRef } from "react";
import "./hex-margins.css";

type Tile = { x: number; y: number; lift: number; target: number };
const radius = 46;
const pitch = Math.sqrt(3) * radius;
const reach = 176;

function attachLight(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const hex = new Path2D();
  for (let i = 0; i < 6; i++) {
    const angle = i * Math.PI / 3;
    hex.lineTo(Math.sin(angle) * (radius - 1.4), Math.cos(angle) * (radius - 1.4));
  }
  hex.closePath();

  const tiles: Tile[] = [];
  let frame = 0;
  let last = 0;
  let dark = false;
  let scale = 1;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");

  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    tiles.length = 0;
    canvas.width = canvas.height = 0;
  }

  const prepare = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    scale = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    ctx.scale(scale, scale);
    for (let row = 0; row * radius * 1.5 < h + radius; row++) {
      const start = (row % 2) * pitch / 2;
      for (let x = start; x < w + pitch / 2; x += pitch) {
        tiles.push({ x, y: row * radius * 1.5, lift: 0, target: 0 });
      }
    }
  };

  const paint = (now: number) => {
    const dt = Math.min(50, now - last);
    last = now;
    frame = 0;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let moving = false;
    let visible = false;
    for (const tile of tiles) {
      // Lift quickly under the cursor. Let each cell settle independently.
      const delta = tile.target - tile.lift;
      if (Math.abs(delta) < .004) tile.lift = tile.target;
      else {
        tile.lift += delta * (1 - Math.exp(-dt / (delta > 0 ? 58 : 98)));
        moving = true;
      }
      const level = tile.lift;
      if (!level) continue;
      visible = true;
      ctx.save();
      ctx.translate(tile.x, tile.y);
      ctx.globalAlpha = level;
      // A luminous base stays at paper level while the opaque cap lifts.
      ctx.fillStyle = dark ? "#75d7aa" : "#f2a46f";
      ctx.shadowColor = dark ? "#50c99c85" : "#e88a4f73";
      ctx.shadowBlur = 13 * level * scale;
      ctx.shadowOffsetY = 2 * level * scale;
      ctx.fill(hex);
      ctx.shadowColor = "transparent";
      ctx.translate(0, -7 * level);
      ctx.globalAlpha = 1;
      ctx.fillStyle = dark ? "#161616" : "#ffffff";
      ctx.fill(hex);
      ctx.globalAlpha = level;
      const cap = ctx.createLinearGradient(0, -radius, 0, radius);
      cap.addColorStop(0, dark ? "#1e2421" : "#ffffff");
      cap.addColorStop(1, dark ? "#171a19" : "#fffaf5");
      ctx.fillStyle = cap;
      ctx.fill(hex);
      ctx.strokeStyle = dark ? "#98dbbf" : "#e69963";
      ctx.lineWidth = 1.2;
      ctx.stroke(hex);
      ctx.restore();
    }
    if (moving) frame = requestAnimationFrame(paint);
    else if (!visible) clear();
  };

  function update(event?: PointerEvent) {
    if (motion.matches || event?.pointerType === "touch") return;
    if (!tiles.length) {
      if (!event) return;
      prepare();
    }
    for (const tile of tiles) {
      const d = event ? Math.hypot(tile.x - event.offsetX, tile.y - event.offsetY) : reach;
      const weight = Math.max(0, 1 - d / reach);
      tile.target = weight * weight * (3 - 2 * weight);
    }
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(paint);
    }
  }

  function enter(event: PointerEvent) {
    dark = getComputedStyle(canvas).colorScheme === "dark";
    update(event);
  }
  const leave = () => update();
  canvas.addEventListener("pointerenter", enter);
  canvas.addEventListener("pointermove", update);
  canvas.addEventListener("pointerleave", leave);
  window.addEventListener("blur", leave);
  window.addEventListener("resize", clear);
  motion.addEventListener("change", clear);
  return () => {
    clear();
    canvas.removeEventListener("pointerenter", enter);
    canvas.removeEventListener("pointermove", update);
    canvas.removeEventListener("pointerleave", leave);
    window.removeEventListener("blur", leave);
    window.removeEventListener("resize", clear);
    motion.removeEventListener("change", clear);
  };
}

function Margin({ side }: { side: "left" | "right" }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (ref.current) return attachLight(ref.current);
  }, []);
  return <canvas ref={ref} className={"hex-margin " + side} width={0} height={0} aria-hidden="true" />;
}

export function HexMargins() {
  return <><Margin side="left" /><Margin side="right" /></>;
}
