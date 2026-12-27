import { expect, it } from "vitest";
import { dailyColor } from "./daily";

it.each([
  ["2026-12-31", ["#3f3f64", "#e372dd", "#dff533", "#d11467"]],
  ["2027-01-01", ["#080f40", "#582451", "#0993fa", "#200efb"]],
] as const)("keeps the shared sequence stable for %s UTC", (date, expected) => {
  expect([0, 1, 2, 10].map((index) => dailyColor(date, index))).toEqual(expected);
});
