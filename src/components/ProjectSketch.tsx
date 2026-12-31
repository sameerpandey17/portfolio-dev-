"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";
import "./sketches.css";

function CodeReview() {
  return (
    <>
      <rect x="16" y="12" width="88" height="70" rx="6" />
      <path d="M16 27H104M23 20h1m5 0h1m5 0h1" />
      <g strokeWidth="3">
        <path d="M27 37h11m5 0h22M36 46h12m6 0h18M36 55h9m6 0h25M27 64h21m5 0h8M27 73h8" />
        <path className="accent" d="M70 37h8M77 46h11M66 64h6" />
      </g>
      <path className="scanner accent" d="M10 29h100" strokeWidth="2" />
      <g className="stamp accent">
        <circle cx="94" cy="70" r="14" fill="var(--panel)" />
        <path d="m87 70 5 5 9-10" strokeWidth="2.3" />
      </g>
    </>
  );
}

function Report() {
  return (
    <>
      <path d="M12 22h27l10 10v42H12ZM39 22v10h10M19 39h21m-21 6h15m-15 6h20m-20 6h10m-10 6h16" />
      <path className="accent transfer" d="M54 48h12m-5-5 5 5-5 5" />
      <rect x="72" y="17" width="39" height="62" rx="4" />
      {[30, 47, 64].map((y, i) => (
        <g key={y} transform={"translate(79 " + y + ")"}>
          <path d="M12-2h12M12 3h8" />
          <path className={"accent trace step-" + i} d="m0 0 3 3 5-7" pathLength="1" strokeWidth="2" />
        </g>
      ))}
    </>
  );
}

function Reward() {
  return (
    <>
      <path d="M13 15v62h96" />
      <path d="M14 57h94M14 37h94M14 17h94" opacity=".35" strokeDasharray="2 5" />
      <path className="trace accent curve" d="M18 68Q31 68 39 48T62 43T83 33T103 18" pathLength="1" strokeWidth="2.5" />
      <g className="accent stamp">
        <circle cx="103" cy="18" r="4" fill="var(--panel)" strokeWidth="2" />
        <circle cx="103" cy="18" r="9" opacity=".45" />
      </g>
    </>
  );
}

function Landmarks() {
  return (
    <>
      <path d="M17 30V16h14m58 0h14v14m0 36v14H89m-58 0H17V66" />
      <path d="M34 39Q34 11 60 11T86 39L82 59Q74 81 60 84Q46 81 38 59Z" />
      <path className="mesh" opacity=".5" d="M34 39 60 23 86 39 60 54ZM38 59l9-20 13 15 13-15 9 20-22 25ZM38 59l22-5 22 5-22 8ZM60 23v31" />
      <g className="accent" strokeWidth="2.2">
        <path d="m56 54 4 1 4-1M50 62q10 9 20 0" />
        <path className="wink" d="M41 39q6-6 12 0-6 6-12 0Z" />
        <path d="M67 39q6-6 12 0-6 6-12 0Z" />
      </g>
      {[[34,39],[60,23],[86,39],[38,59],[60,54],[82,59],[60,84]].map(([x,y]) =>
        <circle key={x + "-" + y} className="accent" cx={x} cy={y} r="1.6" fill="var(--panel)" />
      )}
    </>
  );
}

function Budget() {
  return (
    <>
      <circle cx="60" cy="48" r="31" opacity=".17" strokeWidth="6" />
      <circle className="accent trace budget" cx="60" cy="48" r="31" strokeWidth="6" pathLength="1" transform="rotate(-90 60 48)" />
      <path d="M12 29v11q0 5 5 5t5-5V29M17 29v39M105 68V29q-7 8-7 20h7" />
      <path className="accent" d="M51 36h18m-18 6h18M52 36h5a6.5 6.5 0 0 1 0 13h-5l13 12" strokeWidth="2.5" />
    </>
  );
}

const sketches = {
  nightbreach: CodeReview, aivoa: Report, nutrisync: Reward,
  visionlink: Landmarks, calorupee: Budget,
};

export function ProjectSketch({ id, name }: { id: string; name: string }) {
  const [play, setPlay] = useState(0);
  const Sketch = sketches[id as keyof typeof sketches];
  if (!Sketch) return null;
  return (
    <div className="sketch">
      <svg key={play} className="drawing" viewBox="0 0 120 96" aria-hidden="true"
        stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Sketch />
      </svg>
      <button
        type="button" onClick={() => setPlay(n => n + 1)}
        aria-label={"Replay " + name + " illustration"} title="Replay illustration"
      >
        <RotateCcw size={12} />
      </button>
    </div>
  );
}
