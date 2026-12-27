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
  const sum = max + min;
  const saturation = delta ? (100 * delta) / Math.min(sum, 510 - sum) : 0;
  return { sum, delta, hue: (sector * 60 + 360) % 360, saturation, lightness: (100 * sum) / 510 };
}

function round(value: number) {
  return Number(value.toFixed(2));
}

export function formatColor(hex: string, format: Format) {
  if (format === "hex") return hex;
  if (format === "rgb") return `rgb(${channels(hex).join(" ")})`;
  const { hue, saturation, lightness } = colorMetrics(hex);
  return `hsl(${round(hue)} ${round(saturation)}% ${round(lightness)}%)`;
}

function parseHex(input: string) {
  const match = /^#?([a-f0-9]{3}|[a-f0-9]{6})$/i.exec(input.trim());
  if (!match) return null;
  const digits = match[1].toLowerCase();
  return "#" + (digits.length === 3 ? digits.replace(/./g, "$&$&") : digits);
}

export function toHex(channels: number[]) {
  return "#" + channels.map((value) => Math.round(value).toString(16).padStart(2, "0")).join("");
}

function parseComponent(token: string, unit: string, max?: number) {
  if (!token.endsWith(unit)) return NaN;
  const digits = token.slice(0, token.length - unit.length);
  if (!/^[+-]?(?:\d*\.)?\d+$/.test(digits)) return NaN;
  const value = Number(digits);
  if (max !== undefined && (value < 0 || value > max)) return NaN;
  return value;
}

export function parseColor(input: string) {
  const text = input.trim().toLowerCase();
  const match = /^(rgb|hsl)\((.*)\)$/.exec(text);
  if (!match) return parseHex(text);

  const body = match[2].trim();
  const comma = body.includes(",");
  const parts = comma ? body.split(",").map((part) => part.trim()) : body.split(/\s+/);
  if (parts.length !== 3) return null;

  if (match[1] === "rgb") {
    const rgb = parts.map((part) => {
      if (part.endsWith("%")) return (parseComponent(part, "%", 100) * 255) / 100;
      return parseComponent(part, "", 255);
    });
    if (comma && parts.some((part) => part.endsWith("%") !== parts[0].endsWith("%"))) return null;
    return rgb.every(Number.isFinite) ? toHex(rgb) : null;
  }

  const hue = parseComponent(parts[0], parts[0].endsWith("deg") ? "deg" : "");
  const saturation = parseComponent(parts[1], "%", 100) / 100;
  const lightness = parseComponent(parts[2], "%", 100) / 100;
  if (![hue, saturation, lightness].every(Number.isFinite)) return null;

  return hslToHex(hue, saturation, lightness);
}

export function hslToHex(hue: number, saturation: number, lightness: number) {
  // HSL to sRGB, with the three channels offset by a third of a turn.
  const amplitude = saturation * Math.min(lightness, 1 - lightness);
  return toHex(
    [0, 8, 4].map((offset) => {
      const k = (offset + ((hue % 360) + 360) / 30) % 12;
      return 255 * (lightness - amplitude * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
    }),
  );
}

function relativeLuminance(hex: string) {
  const [r, g, b] = channels(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(first: string, second: string) {
  const a = relativeLuminance(first);
  const b = relativeLuminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function textColor(hex: string) {
  const luminance = relativeLuminance(hex);
  const blackContrast = (luminance + 0.05) / 0.05;
  const whiteContrast = 1.05 / (luminance + 0.05);
  return blackContrast > whiteContrast ? "black" : "white";
}

export function colorScale(color: string) {
  const rgb = channels(color);
  return [80, 60, 40, 20, 0, -20, -40, -60, -80].map((step) => {
    const target = step > 0 ? 255 : 0;
    const hex = toHex(rgb.map((value) => value + ((target - value) * Math.abs(step)) / 100));
    return { step, hex };
  });
}

export function mixColors(first: string, second: string, percent: number) {
  const end = channels(second);
  return toHex(
    channels(first).map((start, i) => (start * (100 - percent) + end[i] * percent) / 100),
  );
}
