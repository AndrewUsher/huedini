import { expect, it } from "vitest";
import { paintName } from "./paintName";

it("uses hue families including reds on both sides of zero", () => {
  expect(paintName("#ff0000")).toBe(paintName("#FF0000"));
  expect(paintName("#ff0001")).toMatch(/ (Ketchup|Fire Engine|Tomato|Lobster)$/);
  expect(paintName("#0000ff")).toMatch(/ (Blueberry|Ballpoint Pen|Blueprint|Blue Screen)$/);
});

it("uses neutral nouns near gray and different modifiers for pale and dark colors", () => {
  expect(paintName("#808081")).toMatch(/ (Newspaper|Printer Dust|Office Carpet|Pigeon)$/);
  expect(paintName("#ffffff")).toMatch(/^(Sun-Bleached|Ghostly|Whipped|Barely There) /);
  expect(paintName("#000000")).toBe("Midnight Newspaper");
});
