import { parseCalendar, type Calendar } from "./calendar";
import snapshot from "./github-snapshot.json";

export type ActivityData = Calendar & { through: string; snapshot: boolean };

const puneDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
});

async function getYear(saved: Calendar): Promise<ActivityData> {
  const year = Number(saved.start.slice(0, 4));
  try {
    const url = new URL("https://github.com/users/sameerpandey17/contributions");
    url.searchParams.set("from", saved.start);
    url.searchParams.set("to", year + "-12-31");
    const response = await fetch(url, {
      headers: { "Accept-Language": "en", Accept: "text/html" },
      next: { revalidate: 21600 },
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) throw new Error("GitHub returned " + response.status);
    const calendar = parseCalendar(await response.text(), year);
    return { ...calendar, through: puneDate.format(new Date()), snapshot: false };
  } catch (error) {
    console.warn("Using saved GitHub activity:", error instanceof Error ? error.message : error);
    return { ...saved, through: snapshot.through, snapshot: true };
  }
}

export function getActivity() {
  return Promise.all(snapshot.years.map(getYear));
}
