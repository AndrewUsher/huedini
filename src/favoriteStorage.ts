import { parseColor } from "./color";

const key = "color-favorites";

function decode(raw: string | null): string[] {
  if (!raw) return [];
  let values: unknown;
  try {
    values = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(values)) return [];

  const colors = new Set<string>();
  for (const value of values) {
    if (typeof value !== "string") continue;
    const color = parseColor(value);
    if (color) colors.add(color);
  }
  return [...colors];
}

export function restoreFavorites() {
  try {
    return { colors: decode(localStorage.getItem(key)), sessionOnly: false };
  } catch {
    return { colors: [], sessionOnly: true };
  }
}

export function saveFavorites(colors: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(colors));
    return true;
  } catch {
    return false;
  }
}
