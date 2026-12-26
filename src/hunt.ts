export const stripes = [
  { name: "Red", start: 345, sample: "#ff4055" },
  { name: "Orange", start: 15, sample: "#ff912e" },
  { name: "Yellow", start: 45, sample: "#ffdf38" },
  { name: "Green", start: 75, sample: "#38da84" },
  { name: "Blue", start: 165, sample: "#359cff" },
  { name: "Indigo", start: 255, sample: "#875aff" },
  { name: "Violet", start: 285, sample: "#f064ef" },
];

export function stripeIndex(hue: number) {
  for (let i = stripes.length - 1; i > 0; i--) {
    if (hue >= stripes[i].start && hue < stripes[0].start) return i;
  }
  return 0;
}

export function classify(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  const sum = max + min,
    delta = max - min;
  // Compare on the byte scale so threshold colors stay inclusive.
  if (sum < 510 * 0.15) return "Too dark to collect.";
  if (sum > 510 * 0.85) return "Too light to collect.";
  if (!delta || delta * 10 < 3 * Math.min(sum, 510 - sum)) return "Too muted to collect.";
  const sector =
    max === r ? (g - b) / delta : max === g ? 2 + (b - r) / delta : 4 + (r - g) / delta;
  return stripeIndex((sector * 60 + 360) % 360);
}

export interface Hunt {
  active: boolean;
  colors: (string | null)[];
  rolls: number;
  best: number | null;
  feedback?: string;
  latest?: number;
  record?: boolean;
}

export function freshHunt(active = false, best: number | null = null): Hunt {
  return { active, best, rolls: 0, colors: stripes.map(() => null) };
}

export type Action = { type: "roll"; color: string } | { type: "open" | "exit" | "restart" };

export function reduceHunt(state: Hunt, action: Action): Hunt {
  const { best, colors, active } = state;
  switch (action.type) {
    case "restart":
      return freshHunt(true, best);
    case "open":
      return { ...state, active: true };
    case "exit":
      return colors.every(Boolean)
        ? freshHunt(false, best)
        : { ...state, active: false, latest: undefined };
  }
  if (!active || colors.every(Boolean)) return state;
  const next = { ...state, rolls: state.rolls + 1, latest: undefined };
  const index = classify(action.color);
  if (typeof index === "string") return { ...next, feedback: index };
  const name = stripes[index].name;
  if (colors[index]) return { ...next, feedback: `Already collected ${name}!` };
  const updated = colors.slice();
  updated[index] = action.color;
  const record = updated.every(Boolean) && (best === null || next.rolls < best);
  return {
    ...next,
    colors: updated,
    latest: index,
    feedback: `You found ${name}!`,
    record,
    best: record ? next.rolls : best,
  };
}

const key = "rainbow-hunt-v1";
export function restoreHunt(): Hunt {
  try {
    const { active, best, colors, rolls } = JSON.parse(localStorage.getItem(key) ?? "null");
    if (
      typeof active === "boolean" &&
      Number.isSafeInteger(rolls) &&
      rolls >= 0 &&
      (best === null || (Number.isSafeInteger(best) && best >= stripes.length)) &&
      Array.isArray(colors) &&
      colors.length === stripes.length &&
      colors.every(
        (color, i) =>
          color === null ||
          (typeof color === "string" && /^#[a-f0-9]{6}$/i.test(color) && classify(color) === i),
      ) &&
      colors.filter(Boolean).length <= rolls &&
      (!colors.every(Boolean) || (active && best !== null && best <= rolls))
    ) {
      return { active, best, colors, rolls };
    }
  } catch {
    /* Storage can be unavailable or contain invalid JSON. */
  }
  return freshHunt();
}

export function saveHunt({ active, best, colors, rolls }: Hunt) {
  try {
    localStorage.setItem(key, JSON.stringify({ active, best, colors, rolls }));
  } catch {
    /* Keep playing in memory. */
  }
}
