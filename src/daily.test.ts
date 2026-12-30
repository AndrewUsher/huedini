import { expect, it } from "vitest";
import { dailyStreaks, dailyColor } from "./daily";

it.each([
  ["2026-12-31", ["#3f3f64", "#e372dd", "#dff533", "#d11467"]],
  ["2027-01-01", ["#080f40", "#582451", "#0993fa", "#200efb"]],
] as const)("keeps the shared sequence stable for %s UTC", (date, expected) => {
  expect([0, 1, 2, 10].map((index) => dailyColor(date, index))).toEqual(expected);
});
it("counts unique UTC puzzle dates across gaps, late wins and New Year", () => {
  const wins = ["2026-12-31", "2027-01-02", "2027-01-02"];
  expect(dailyStreaks(wins, "2027-01-03")).toEqual({ current: 1, longest: 1 });
  wins.push("2027-01-01");
  expect(dailyStreaks(wins, "2027-01-03")).toEqual({ current: 3, longest: 3 });
  expect(dailyStreaks(wins, "2027-01-04")).toEqual({ current: 0, longest: 3 });
});
