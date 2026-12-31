"use client";

import { Check, Copy, Moon, Sun } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function ThemeButton() {
  function toggle() {
    const root = document.documentElement;
    const theme = getComputedStyle(root).colorScheme === "dark" ? "light" : "dark";
    root.dataset.theme = theme;
    try {
      localStorage.setItem("theme", theme);
    } catch {
      // The current page still changes when storage is blocked.
    }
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
