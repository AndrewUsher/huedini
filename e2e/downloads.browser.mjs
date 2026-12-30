import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

for (const gradient of [false, true]) {
  const group = gradient ? "Gradient PNG" : "Solid PNG";
  test(group, async ({ page }, info) => {
    await page.goto("/#000000");
    await page.getByRole("tab", { name: "Export" }).click();
    const pending = page.waitForEvent("download");
    await page
      .getByRole("group", { name: group })
      .getByRole("button", { name: /Square/ })
      .click();
    const download = await pending;
    const path = info.outputPath(download.suggestedFilename());
    await download.saveAs(path);
    expect(download.suggestedFilename()).toBe(
      (gradient ? "000000-ffffff-135deg" : "000000") + "-2048x2048.png",
    );
    const bytes = await readFile(path);
    expect(bytes.subarray(1, 4).toString()).toBe("PNG");
    const result = await page.evaluate(async (base64) => {
      const image = new Image();
      image.src = "data:image/png;base64," + base64;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(image, 0, 0);
      return {
        size: [image.width, image.height],
        pixels: [0, 1024, 2047].map((i) => Array.from(ctx.getImageData(i, i, 1, 1).data)),
      };
    }, bytes.toString("base64"));
    expect(result.size).toEqual([2048, 2048]);
    for (const [i, pixel] of result.pixels.entries()) {
      expect(pixel[3]).toBe(255);
      for (const channel of pixel.slice(0, 3))
        expect(Math.abs(channel - (gradient ? [0, 128, 255][i] : 0))).toBeLessThanOrEqual(2);
    }
  });
}
