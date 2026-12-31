export type Calendar = { start: string; counts: number[]; levels: number[] };

// GitHub serves the public calendar in weekday rows. The accessible tooltips
// carry exact counts, whereas the cells themselves only carry intensity.
export function parseCalendar(html: string, year: number): Calendar {
  const byId = new Map<string, number>();
  for (const [, tag, value] of html.matchAll(/<tool-tip\b([^>]*)>\s*(No|[\d,]+) contributions? on /gi)) {
    const id = tag.match(/\bfor="([^"]+)"/)?.[1];
    if (id) byId.set(id, value === "No" ? 0 : Number(value.replaceAll(",", "")));
  }
  const days = [];
  for (const [tag] of html.matchAll(/<td\b[^>]*data-date="[^"]+"[^>]*>/gi)) {
    const date = tag.match(/data-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
    const level = tag.match(/data-level="([0-4])"/)?.[1];
    const id = tag.match(/\bid="([^"]+)"/)?.[1];
    const count = id && byId.get(id);
    if (!date || !level || typeof count !== "number" || !Number.isSafeInteger(count)) {
      throw new Error("Unexpected GitHub calendar cell");
    }
    days.push({ date, level: Number(level), count });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));
  const start = days[0]?.date;
  const epoch = Date.parse(start);
  if (start !== year + "-01-01" || days.at(-1)?.date !== year + "-12-31" ||
      days.some((day, i) => Date.parse(day.date) !== epoch + i * 86400000)) {
    throw new Error("Incomplete GitHub calendar");
  }
  return { start, counts: days.map(d => d.count), levels: days.map(d => d.level) };
}
