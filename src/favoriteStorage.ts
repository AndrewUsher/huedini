import { parseColor } from "./color";

export const favoriteKey = "color-favorites";

export function decode(raw: string | null, strict = false): string[] | null {
  if (!raw) return null;
  let values: unknown;
  try {
    values = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(values)) return null;

  const colors = new Set<string>();
  for (const value of values) {
    const color = typeof value === "string" ? parseColor(value) : null;
    if (!color && strict) return null;
    if (color) colors.add(color);
  }
  return [...colors];
}

export function restoreFavorites() {
  try {
    return { colors: decode(localStorage.getItem(favoriteKey)) ?? [], sessionOnly: false };
  } catch {
    return { colors: [], sessionOnly: true };
  }
}

export function saveFavorites(colors: string[]) {
  try {
    localStorage.setItem(favoriteKey, JSON.stringify(colors));
    return true;
  } catch {
    return false;
  }
}
