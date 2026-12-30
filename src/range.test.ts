import { previewColors, unrestricted } from "./ColorRange";
import { it, expect, vi } from "vitest";
it("previews wrapped and fixed ranges without rolling", () => {
  const random = vi.spyOn(Math, "random");
  const limits = {
    ...unrestricted,
    hueFrom: "340",
    hueTo: "20",
    saturationFrom: "100",
    lightnessFrom: "50",
    lightnessTo: "50",
  };
  expect(previewColors(limits)[4]).toBe("#ff0000");
  expect(new Set(previewColors({ ...limits, hueFrom: "20" })).size).toBe(1);
  expect(previewColors({ ...limits, hueFrom: "" })).toEqual([]);
  expect(random).not.toHaveBeenCalled();
  random.mockRestore();
});
