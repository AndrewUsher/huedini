import { it, expect } from "vitest";
import { formatColor, parseHex } from "./color";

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
});

it.each([
  [" #aBc ", "#aabbcc"],
  ["00F", "#0000ff"],
  ["#00AaCC", "#00aacc"],
  ["123456", "#123456"],
])("normalizes %s", (input, expected) => {
  expect(parseHex(input)).toBe(expected);
});

it.each(["", "#", "##abc", "abcd", "#12345", "12345678", "12 3456", "xyz"])(
  "rejects invalid hex input %j",
  (input) => expect(parseHex(input)).toBeNull(),
);
