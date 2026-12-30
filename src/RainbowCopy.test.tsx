// @vitest-environment jsdom
import { render, screen, fireEvent } from "@testing-library/react";
import { it, expect } from "vitest";
import { RainbowCopy, rainbowCss } from "./RainbowCopy";
it("offers ordered hard stops for manual copying without clipboard access", async () => {
  const colors = ["#ff0000", "#ffa500", "#ffff00", "#00ff00", "#0000ff", "#4400ff", "#8800ff"];
  render(<RainbowCopy colors={colors} />);
  fireEvent.click(screen.getByText("Copy rainbow CSS"));
  const field = await screen.findByRole<HTMLTextAreaElement>("textbox");
  expect(field.value).toBe(rainbowCss(colors));
  expect(field.value.match(/#[0-9a-f]{6}/g)).toEqual(colors);
  expect(field.value).toContain("100%);");
});
