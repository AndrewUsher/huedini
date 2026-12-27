import { useEffect, useState } from "react";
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

interface Daily {
  active: string | null;
  runs: Record<string, Hunt>;
}

function advance(hunt: Hunt, date: string) {
  return reduceHunt(hunt, { type: "roll", color: dailyColor(date, hunt.rolls), time: 0 });
}

function restoreDaily(): Daily {
  const runs: Record<string, Hunt> = {};
  try {
    const { active, counts } = JSON.parse(localStorage.getItem(key) ?? "{}");
    for (const [date, count] of Object.entries(counts ?? {})) {
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        !Number.isFinite(Date.parse(date)) ||
        new Date(date).toISOString().slice(0, 10) !== date ||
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
      active: typeof active === "string" && Object.hasOwn(runs, active) ? active : null,
      runs,
    };
  } catch {
    return { active: null, runs: {} };
  }
}

export function useDaily() {
  const [today, setToday] = useState(utcDate);
  const [daily, setDaily] = useState(restoreDaily);
  const { active, runs } = daily;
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
      localStorage.setItem(key, JSON.stringify({ active, counts }));
    } catch {
      // Daily play remains available in memory.
    }
  }, [active, runs, today]);

  function open(date: string) {
    setDaily({ active: date, runs: { ...runs, [date]: runs[date] ?? freshHunt(true) } });
  }

  function exit() {
    setDaily({ active: null, runs });
  }

  function roll() {
    if (!active) return;
    const hunt = runs[active];
    if (hunt.colors.every(Boolean)) return;
    const next = advance(hunt, active);
    setDaily({ active, runs: { ...runs, [active]: next } });
    return next.lastRoll;
  }

  const dates = [
    today,
    ...Object.keys(runs)
      .filter((date) => date !== today && !runs[date].colors.every(Boolean))
      .sort()
      .reverse(),
  ];
  return { active, runs, dates, open, exit, roll };
}
