import { useMemo, useEffect, useState } from "react";
import { freshHunt, reduceHunt, type Hunt } from "./hunt";

const dayMs = 86400000;
const key = "rainbow-daily-v1";

function utcDate() {
  return new Date().toISOString().slice(0, 10);
}

// Index directly into Mulberry32 so a saved roll count determines the next color.
export function dailyColor(date: string, index: number) {
  const day = Date.parse(date) / dayMs;
  let x = (day + Math.imul(index + 1, 0x6d2b79f5)) | 0;
  x = Math.imul(x ^ (x >>> 15), x | 1);
  x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
  return "#" + ((x ^ (x >>> 14)) >>> 8).toString(16).padStart(6, "0");
}

function validDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
  );
}
export function dailyStreaks(completed: string[], today: string) {
  let length = 0,
    longest = 0,
    previous = -Infinity;
  const now = Date.parse(today);
  for (const date of [...new Set(completed)].sort()) {
    const day = Date.parse(date);
    if (day > now) continue;
    length = day - previous === dayMs ? length + 1 : 1;
    longest = Math.max(longest, length);
    previous = day;
  }
  return { current: now - previous <= dayMs ? length : 0, longest };
}
interface Daily {
  archived: string[];
  active: string | null;
  runs: Record<string, Hunt>;
}

function advance(hunt: Hunt, date: string) {
  return reduceHunt(hunt, { type: "roll", color: dailyColor(date, hunt.rolls), time: 0 });
}

function restoreDaily(): Daily {
  const runs: Record<string, Hunt> = {};
  try {
    const { active, counts, completed } = JSON.parse(localStorage.getItem(key) ?? "{}");
    for (const [date, count] of Object.entries(counts ?? {})) {
      if (
        !validDate(date) ||
        typeof count !== "number" ||
        !Number.isSafeInteger(count) ||
        count < 0 ||
        count > 10000
      )
        continue;
      // Replay only counted rolls, without retaining derived colors or replaying confetti.
      let hunt = freshHunt(true);
      while (hunt.rolls < count && !hunt.colors.every(Boolean)) hunt = advance(hunt, date);
      if (hunt.rolls === count) runs[date] = { ...hunt, latest: undefined };
    }
    return {
      archived: Array.isArray(completed) ? completed.filter(validDate) : [],
      active: typeof active === "string" && Object.hasOwn(runs, active) ? active : null,
      runs,
    };
  } catch {
    return { active: null, runs: {}, archived: [] };
  }
}

export function useDaily() {
  const [today, setToday] = useState(utcDate);
  const [daily, setDaily] = useState(restoreDaily);
  const { active, runs, archived } = daily;
  const completed = useMemo(
    () => [
      ...new Set([
        ...archived,
        ...Object.keys(runs).filter((day) => runs[day].colors.every(Boolean)),
      ]),
    ],
    [archived, runs],
  );
  useEffect(() => {
    let timer: number;
    function update() {
      window.clearTimeout(timer);
      setToday(utcDate());
      timer = window.setTimeout(update, dayMs - (Date.now() % dayMs));
    }
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  useEffect(() => {
    const counts = Object.fromEntries(
      Object.entries(runs)
        .filter(([date, hunt]) => date === today || date === active || !hunt.colors.every(Boolean))
        .map(([date, hunt]) => [date, hunt.rolls]),
    );
    try {
      localStorage.setItem(key, JSON.stringify({ active, counts, completed }));
    } catch {
      // Daily play remains available in memory.
    }
  }, [active, runs, today, completed]);

  function open(date: string) {
    setDaily({ archived, active: date, runs: { ...runs, [date]: runs[date] ?? freshHunt(true) } });
  }

  function exit() {
    setDaily({ archived, active: null, runs });
  }

  function roll() {
    if (!active) return;
    const hunt = runs[active];
    if (hunt.colors.every(Boolean)) return;
    const next = advance(hunt, active);
    setDaily({ archived, active, runs: { ...runs, [active]: next } });
    return next.lastRoll;
  }

  const dates = [
    today,
    ...Object.keys(runs)
      .filter((date) => date !== today && !runs[date].colors.every(Boolean))
      .sort()
      .reverse(),
  ];
  return { streaks: dailyStreaks(completed, today), active, runs, dates, open, exit, roll };
}
