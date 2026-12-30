import { grade } from "./ContrastChecker";
import { it, expect } from "vitest";
it.each([3, 4.5, 7])("checks unrounded ratios at %s", (threshold) => {
  expect(grade(threshold - 0.001, threshold)).toBe("Fail");
  expect(grade(threshold, threshold)).toBe("Pass");
});
