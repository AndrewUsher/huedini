import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test.use({ permissions: ["clipboard-read", "clipboard-write"], reducedMotion: "reduce" });
const button = (page, name) => page.getByRole("button", { name, exact: typeof name === "string" });
const tab = (page, name) => page.getByRole("tab", { name, exact: true }).click();
const code = (page) => page.locator("output");
const clipboard = (page) => page.evaluate(() => navigator.clipboard.readText());
test.beforeEach(async ({ page }) => {
  await page.goto("/#ff0000");
  await expect(code(page)).toHaveText("#ff0000");
});

test("image keyboard sampling, transparent pixels, extracted colors and history", async ({
  page,
}) => {
  const png = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 3;
    canvas.height = 1;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "blue";
    ctx.fillRect(1, 0, 1, 1);
    ctx.fillStyle = "lime";
    ctx.fillRect(2, 0, 1, 1);
    return canvas.toDataURL().split(",")[1];
  });
  await page.getByLabel(/Choose a PNG/).setInputFiles({
    name: "sample.png",
    mimeType: "image/png",
    buffer: Buffer.from(png, "base64"),
  });
  const image = page.getByAltText(/Select a pixel/);
  await expect(button(page, /Apply image color/)).toHaveCount(2);
  await image.focus();
  await image.press("ArrowLeft");
  await image.press("Enter");
  await expect(page.getByText(/Pixel 0, 0: That pixel/)).toBeVisible();
  await image.press("ArrowRight");
  await image.press("Enter");
  await expect(code(page)).toHaveText("#0000ff");
  await button(page, "Apply image color #00ff00").click();
  await expect(code(page)).toHaveText("#00ff00");
  await page.getByText("Recent colors (3)").click();
  await button(page, "History 1: #ff0000").click();
  await button(page, "Forward").click();
  await expect(code(page)).toHaveText("#0000ff");
});

test("range previews and saved presets survive a reload", async ({ page }) => {
  const strip = page.getByRole("group", { name: "Range preview" });
  const hue = page.getByLabel("hue from");
  await hue.fill("");
  await expect(strip).toBeHidden();
  await hue.fill("340");
  await page.getByLabel("hue to").fill("20");
  await page.getByLabel("saturation from").fill("100");
  for (const side of ["from", "to"]) await page.getByLabel("lightness " + side).fill("50");
  await expect(strip.getByTitle("#ff0000")).toBeVisible();
  await page.getByText("Range presets").click();
  await page.getByLabel("Preset name").fill("Reds");
  await button(page, "Save preset").click();
  await button(page, "Reset range").click();
  await page.reload();
  await page.getByText("Range presets").click();
  await button(page, "Reds").click();
  await expect(hue).toHaveValue("340");
  await button(page, "Delete Reds").click();
  await expect(button(page, "Reds")).toHaveCount(0);
});

test("favorites sync, undo, backup merge and playback", async ({ page, context }) => {
  const other = await context.newPage();
  await other.goto("/#0000ff");
  await button(other, "Save favorite").click();
  await expect(button(page, "Use #0000ff")).toBeVisible();
  await page.bringToFront();
  await button(page, "Save favorite").click();
  await page.getByText("Back up or restore favorites").click();
  const pending = page.waitForEvent("download");
  await page.getByText("Download favorites JSON").click();
  const backup = await readFile(await (await pending).path());
  expect(JSON.parse(backup)).toEqual(["#ff0000", "#0000ff"]);
  await button(page, "Remove favorite").click();
  await button(page, "Undo").click();
  await expect(button(other, "Use #ff0000")).toBeVisible();
  await button(page, "Remove #0000ff from favorites").click();
  await expect(button(other, "Save favorite")).toBeVisible();
  await page
    .getByLabel("Import favorites JSON")
    .setInputFiles({ name: "favorites.json", mimeType: "application/json", buffer: backup });
  await expect(page.getByText(/1 new color ·/)).toBeVisible();
  await button(page, "Merge favorites").click();
  await expect(button(page, /^Use #/)).toHaveCount(2);
  await page.getByLabel("Play favorites").check();
  await button(page, "Start slideshow").click();
  await expect(code(page)).toHaveText("#0000ff", { timeout: 8000 });
  await button(page, "Remove favorite").click();
  await expect(button(page, "Start slideshow")).toBeDisabled();
});

test("mobile harmonies, CSS scale and contrast", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await tab(page, "Palette");
  for (const [name, count] of [
    ["Split-complementary", 3],
    ["Square", 4],
  ]) {
    await page.getByRole("combobox", { name: "Palette" }).click();
    await page.getByRole("option", { name }).click();
    const palette = page.getByRole("list", { name: name + " palette" });
    await expect(palette.getByRole("button")).toHaveCount(count);
    const widths = await palette
      .getByRole("button")
      .evaluateAll((nodes) => nodes.map((n) => n.offsetWidth));
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
  await button(page, /180° #00ffff/).click();
  await expect(code(page)).toHaveText("#00ffff");
  await button(page, "Copy scale CSS").click();
  await expect.poll(() => clipboard(page)).toContain("#00ffff;");
  await page.getByLabel("Text color").fill("#00ffff");
  await expect(page.getByRole("row", { name: /^Normal .* Fail$/ })).toBeVisible();
  await button(page, /Use #000000/).click();
  await expect(page.getByRole("row", { name: /^Normal .* Pass$/ })).toBeVisible();
});

test("custom gradient opens in a fresh tab", async ({ page, context }) => {
  await tab(page, "Export");
  await page.getByLabel("Second color").fill("#112233");
  await page.getByRole("slider", { name: "Angle" }).press("Home");
  await button(page, "Copy gradient link").click();
  await expect.poll(() => clipboard(page)).toContain("#gradient-ff0000-112233-0");
  const link = await clipboard(page);
  const other = await context.newPage();
  await other.goto(link);
  await expect(
    other.getByText("background-image: linear-gradient(0deg, #ff0000, #112233);"),
  ).toBeVisible();
});

test("missed guesses appear only on the results screen", async ({ page }) => {
  await tab(page, "Games");
  await button(page, "Start Guess the Hex").click();
  for (let i = 0; i < 5; i++) {
    const choices = button(page, /^#[0-9a-f]{6}$/);
    const wrong = await choices.evaluateAll((nodes) =>
      nodes.findIndex((node) => {
        const sample = document.createElement("div");
        sample.style.backgroundColor = node.textContent;
        return sample.style.backgroundColor !== node.closest("main").style.backgroundColor;
      }),
    );
    await choices.nth(wrong).click();
    if (i < 4) await button(page, "Next round").click();
  }
  await expect(page.getByText(/^Your pick/)).toHaveCount(5);
  await button(page, "Play again").click();
  await expect(page.getByText("Missed rounds")).toHaveCount(0);
  await button(page, "Exit").click();
  await expect(code(page)).toHaveText("#ff0000");
});

test("daily streaks count consecutive UTC dates and survive refresh", async ({ page }) => {
  for (const date of ["2026-12-31", "2027-01-01"]) {
    await page.clock.setFixedTime(new Date(date + "T12:00:00Z"));
    await page.reload();
    await tab(page, "Games");
    await button(page, "Start Daily Rainbow Hunt · " + date + " UTC").click();
    const roll = button(page, "Generate color");
    for (let i = 0; i < 150 && (await roll.isEnabled()); i++) await roll.press("Enter");
    await expect(roll).toBeDisabled();
    if (date === "2026-12-31")
      await expect(page.getByText("Daily streak · 1 day · Longest 1")).toBeVisible();
    await button(page, "Copy rainbow CSS").click();
    await expect.poll(async () => (await clipboard(page)).match(/#[0-9a-f]{6}/g)?.length).toBe(7);
    await button(page, "Exit").click();
  }
  await page.reload();
  await tab(page, "Games");
  await expect(page.getByText("Daily streak · 2 days · Longest 2")).toBeVisible();
});

test("gallery exports the original rainbow", async ({ page }) => {
  await tab(page, "Games");
  await button(page, "Start Rainbow Hunt").click();
  for (const hex of ["ff0000", "ff8000", "ffff00", "00ff00", "0000ff", "8000ff", "ff00ff"]) {
    await page.evaluate((value) => {
      Math.random = () => Number.parseInt(value, 16) / 0x1000000;
    }, hex);
    await button(page, "Generate color").click();
  }
  await button(page, "Copy rainbow CSS").click();
  await expect.poll(() => clipboard(page)).toContain("#ff00ff");
  const css = await clipboard(page);
  await button(page, "Exit").click();
  await page
    .locator("summary")
    .filter({ hasText: /7 rolls/ })
    .click();
  await page.evaluate(() => navigator.clipboard.writeText(""));
  await button(page, "Copy rainbow CSS").click();
  await expect.poll(() => clipboard(page)).toBe(css);
});

test("manual copy does not steal keyboard focus when revisiting an angle", async ({
  page,
  context,
}) => {
  await context.clearPermissions();
  await tab(page, "Export");
  await button(page, "Copy gradient link").click();
  const field = page.getByLabel("Copy gradient link manually");
  await expect(field).toBeFocused();
  expect(await field.evaluate((node) => node.selectionEnd - node.selectionStart)).toBe(
    (await field.inputValue()).length,
  );
  const slider = page.getByRole("slider", { name: "Angle" });
  await slider.press("ArrowRight");
  await slider.press("ArrowLeft");
  await expect(slider).toBeFocused();
  await expect(field).toBeHidden();
});
