export const formats = ["hex", "rgb", "hsl"] as const;
export type Format = (typeof formats)[number];

export function channels(hex: string) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

export function colorMetrics(hex: string) {
  const [r, g, b] = channels(hex);
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  const delta = max - min;
  const sector = !delta
    ? 0
    : max === r
      ? (g - b) / delta
      : max === g
        ? 2 + (b - r) / delta
        : 4 + (r - g) / delta;
  return { sum: max + min, delta, hue: (sector * 60 + 360) % 360 };
}

function round(value: number) {
  return Number(value.toFixed(2));
}

export function formatColor(hex: string, format: Format) {
  if (format === "hex") return hex;
  if (format === "rgb") return `rgb(${channels(hex).join(" ")})`;
  const { sum, delta, hue } = colorMetrics(hex);
  const saturation = delta ? (100 * delta) / Math.min(sum, 510 - sum) : 0;
  return `hsl(${round(hue)} ${round(saturation)}% ${round((100 * sum) / 510)}%)`;
}

export function parseHex(input: string) {
  const match = /^#?([a-f0-9]{3}|[a-f0-9]{6})$/i.exec(input.trim());
  if (!match) return null;
  const digits = match[1].toLowerCase();
  return "#" + (digits.length === 3 ? digits.replace(/./g, "$&$&") : digits);
}
