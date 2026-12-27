import { it, expect } from "vitest";
import { mixColors, colorScale, formatColor, parseColor } from "./color";

it.each([
  ["#000000", "0 0 0", "0 0% 0%"],
  ["#ffffff", "255 255 255", "0 0% 100%"],
  ["#808080", "128 128 128", "0 0% 50.2%"],
  ["#ff0000", "255 0 0", "0 100% 50%"],
  ["#00ff00", "0 255 0", "120 100% 50%"],
  ["#0000ff", "0 0 255", "240 100% 50%"],
  ["#336699", "51 102 153", "210 50% 40%"],
  ["#3456df", "52 86 223", "228.07 72.77% 53.92%"],
  ["#ff0080", "255 0 128", "329.88 100% 50%"],
])("formats %s from the original channels", (hex, rgb, hsl) => {
  expect(formatColor(hex, "hex")).toBe(hex);
  expect(formatColor(hex, "rgb")).toBe(`rgb(${rgb})`);
  expect(formatColor(hex, "hsl")).toBe(`hsl(${hsl})`);
  expect(parseColor(formatColor(hex, "rgb"))).toBe(hex);
  expect(parseColor(formatColor(hex, "hsl"))).toBe(hex);
});

it.each([
  [" #aBc ", "#aabbcc"],
  ["00F", "#0000ff"],
  ["#00AaCC", "#00aacc"],
  ["123456", "#123456"],
])("normalizes %s", (input, expected) => {
  expect(parseColor(input)).toBe(expected);
});

it.each(["", "#", "##abc", "abcd", "#12345", "12345678", "12 3456", "xyz"])(
  "rejects invalid hex input %j",
  (input) => expect(parseColor(input)).toBeNull(),
);

it.each([
  [" RGB(51, 102, 153) ", "#336699"],
  ["rgb(100% 50% 0%)", "#ff8000"],
  ["hsl(-150deg, 50%, 40%)", "#336699"],
  ["HSL(480 100% 50%)", "#00ff00"],
])("accepts %s", (input, hex) => expect(parseColor(input)).toBe(hex));

it.each([
  "rgb(256 0 0)",
  "rgb(1, , 3)",
  "rgb(-1 0 0)",
  "rgb(10 20, 30)",
  "rgb(1 2 3 / .5)",
  "hsl(0 50 50)",
  "hsl(0 101% 0%)",
  "hsl(0 -1% 50%)",
  "hsl(blue 50% 50%)",
])("rejects malformed or out-of-range %s", (input) => expect(parseColor(input)).toBeNull());

it.each(["#000000", "#ffffff"])("keeps all nine steps valid for %s", (base) => {
  const scale = colorScale(base);
  expect(scale).toHaveLength(9);
  expect(scale.filter(({ hex }) => hex === base)).toHaveLength(5);
  for (const { hex } of scale) expect(hex).toMatch(/^#[0-9a-f]{6}$/);
});

it("mixes RGB channels by the second ingredient's share", () => {
  expect(mixColors("#000000", "#ffffff", 50)).toBe("#808080");
  expect(mixColors("#ff0080", "#00ff80", 0)).toBe("#ff0080");
  expect(mixColors("#ff0080", "#00ff80", 25)).toBe("#bf4080");
  expect(mixColors("#ff0080", "#00ff80", 100)).toBe("#00ff80");
});
