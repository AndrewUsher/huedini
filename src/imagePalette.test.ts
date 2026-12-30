import { it, expect } from "vitest";
import { dominantColors } from "./imagePalette";
it("skips transparent pixels and collapses solid regions", () => {
  expect(dominantColors([1, 2, 3, 0])).toEqual([]);
  expect(dominantColors([1, 2, 3, 255, 1, 2, 3, 255])).toEqual(["#010203"]);
});
