"use client";

import { ChevronDown } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import type { ActivityData } from "@/data/activity";
import "./activity.css";

const month = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" });
const day = new Intl.DateTimeFormat("en", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
});

function CalendarGrid({ data, years, onYear }: {
  data: ActivityData; years: string[]; onYear: (year: string) => void;
}) {
  const scroll = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const { start, counts, levels } = data;
  const epoch = Date.parse(start);
  const offset = new Date(epoch).getUTCDay();
  const last = Math.min(counts.length - 1, (Date.parse(data.through) - epoch) / 86400000);
  const weeks = Math.ceil((counts.length + offset) / 7);
  const date = (i: number) => new Date(epoch + i * 86400000);
  const total = counts.slice(0, last + 1).reduce((sum, count) => sum + count, 0);
  const label = (i: number) =>
    day.format(date(i)) + " · " + counts[i] + (counts[i] === 1 ? " contribution" : " contributions");

  useLayoutEffect(() => {
    const container = scroll.current;
    if (container) {
      const column = Math.floor((offset + last) / 7);
      container.scrollLeft = container.scrollWidth * (column + .5) / weeks - container.clientWidth / 2;
    }
  }, [last, offset, weeks]);

  function navigate(event: React.KeyboardEvent) {
    const current = selected ?? last;
    const destinations: Record<string, number> = {
      ArrowLeft: current - 7, ArrowRight: current + 7,
      ArrowUp: current - 1, ArrowDown: current + 1, Home: 0, End: last,
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    const index = Math.min(last, Math.max(0, destinations[event.key]));
    setSelected(index);
    scroll.current?.querySelectorAll(".day")[index].scrollIntoView({
      block: "nearest", inline: "nearest", behavior: "instant",
    });
  }

  return (
    <div className="calendar">
      <div className="calendar-caption">
        <strong aria-live="polite">
          {total.toLocaleString("en-US")} {total === 1 ? "contribution" : "contributions"} across GitHub
        </strong>
        <select aria-label="Contribution year" value={start} onChange={event => {
          setSelected(null);
          onYear(event.target.value);
        }}>
          {years.map(value => <option key={value} value={value}>{value.slice(0, 4)}</option>)}
        </select>
      </div>
      {data.snapshot && <span>Snapshot through {day.format(date(last))}</span>}
      <div className="calendar-scroll" ref={scroll} tabIndex={-1}>
        <div
          className="calendar-grid"
          role="slider"
          tabIndex={0}
          aria-label="Daily GitHub contributions. Left and right move by week, up and down by day."
          aria-valuemin={0}
          aria-valuemax={last}
          aria-valuenow={selected ?? last}
          aria-valuetext={label(selected ?? last)}
          onFocus={() => setSelected(i => i ?? last)}
          onKeyDown={navigate}
          onBlur={() => setSelected(null)}
          onPointerLeave={event => {
            if (event.pointerType === "mouse" && !event.currentTarget.matches(":focus-visible")) {
              setSelected(null);
            }
          }}
          style={{ gridTemplateColumns: "repeat(" + weeks + ",1fr)" }}
        >
          {counts.map((_, i) => {
            const current = date(i);
            const showMonth = current.getUTCDay() === 0 && current.getUTCDate() <= 7;
            return (
              <span
                key={i}
                className="day"
                aria-hidden="true"
                style={i === 0 ? { gridRowStart: offset + 1 } : undefined}
                data-future={i > last || undefined}
                data-level={levels[i]}
                data-month={showMonth ? month.format(current) : undefined}
                data-active={i === selected || undefined}
                onPointerEnter={event => {
                  if (event.pointerType === "mouse") setSelected(i > last ? null : i);
                }}
                onClick={() => setSelected(i > last ? null : i)}
              />
            );
          })}
        </div>
      </div>
      <div className="calendar-key">
        <span>{selected === null ? "Select a day" : label(selected)}</span>
        <span className="legend" aria-hidden="true">
          Less {[0, 1, 2, 3, 4].map(n => <i key={n} data-level={n} />)} More
        </span>
      </div>
    </div>
  );
}

export function Activity({ data }: { data: ActivityData[] }) {
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(data[0].start);
  const calendar = data.find(item => item.start === year) ?? data[0];
  return (
    <details className="activity" onToggle={event => setOpen(event.currentTarget.open)}>
      <summary><span>GitHub activity</span><ChevronDown size={14} /></summary>
      {open && <CalendarGrid data={calendar} years={data.map(item => item.start)} onYear={setYear} />}
    </details>
  );
}
