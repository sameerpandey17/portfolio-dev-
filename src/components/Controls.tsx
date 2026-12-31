"use client";

import { Check, Copy, Moon, Sun } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { splashPortrait } from "./portraitSplash";

const reducedMotion = "(prefers-reduced-motion: reduce)";
function watchMotion(update: () => void) {
  const media = matchMedia(reducedMotion);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

export function Portrait({ name, photo }: { name: string; photo: string }) {
  const reduced = useSyncExternalStore(watchMotion, () => matchMedia(reducedMotion).matches, () => true);
  const canvas = useRef<HTMLCanvasElement>(null);
  const active = useRef<(() => void) | null>(null);
  useEffect(() => () => active.current?.(), [reduced]);

  function splash(button: HTMLButtonElement) {
    if (active.current || reduced || !canvas.current) return;
    active.current = splashPortrait(button, canvas.current, () => { active.current = null; });
  }

  const image = <Image src={photo} alt={name} width={76} height={76} preload />;
  if (reduced) return <span className="portrait">{image}</span>;
  return (
    <>
      <button
        type="button" className="portrait" aria-label={"Make a splash with " + name + "’s photo"}
        onPointerEnter={event => { if (event.pointerType === "mouse") splash(event.currentTarget); }}
        onClick={event => splash(event.currentTarget)}
      >
        {image}
      </button>
      <canvas ref={canvas} className="portrait-water" width="0" height="0" aria-hidden="true" />
    </>
  );
}

const puneTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true,
});

export function LocalTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    let timer: number;
    function update() {
      window.clearTimeout(timer);
      const now = Date.now();
      setTime(puneTime.format(now));
      timer = window.setTimeout(update, 60_000 - now % 60_000);
    }
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return time && <span className="clock" title="Local time in Pune"> · {time}</span>;
}

export function ThemeButton() {
  const current = useRef<ViewTransition | null>(null);
  function toggle(event: React.MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement;
    const theme = getComputedStyle(root).colorScheme === "dark" ? "light" : "dark";
    function apply() {
      root.dataset.theme = theme;
      try {
        localStorage.setItem("theme", theme);
      } catch {
        // The current page still changes when storage is blocked.
      }
    }
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply();
      return;
    }

    current.current?.skipTransition();
    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    // Cover the farthest corner, including the trailing edge of the ripple.
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty("--impact", x + "px " + y + "px");
    root.style.setProperty("--wave-end", radius + 26 + "px");
    const transition = document.startViewTransition(apply);
    current.current = transition;
    transition.finished.then(() => {
      if (current.current !== transition) return;
      current.current = null;
      root.style.removeProperty("--impact");
      root.style.removeProperty("--wave-end");
    });
  }

  return (
    <button className="theme" onClick={toggle} aria-label="Toggle color theme" title="Toggle color theme">
      <Moon className="moon" size={19} />
      <Sun className="sun" size={19} />
    </button>
  );
}

export function CopyEmail({ email }: { email: string }) {
  const [status, setStatus] = useState("");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("Copied");
    } catch {
      setStatus("Select the address to copy it manually.");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(""), 2500);
  }

  return (
    <span className="copy">
      <button onClick={copy} aria-label="Copy email address" title="Copy email address">
        {status === "Copied" ? <Check size={14} /> : <Copy size={14} />}
      </button>
      <span role="status">{status}</span>
    </span>
  );
}
