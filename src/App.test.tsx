// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { App } from "./App";
import { HexCode } from "./HexCode";

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function copyButton() {
  return screen.getByRole("button", { name: "Copy hex code" });
}

it("copies the full code and restarts the two-second confirmation", async () => {
  vi.useFakeTimers();
  userEvent.setup();
  const write = vi.spyOn(navigator.clipboard, "writeText");
  render(<HexCode color="#00abcd" />);
  for (let i = 1; i <= 2; i++) {
    await act(async () => {
      fireEvent.click(copyButton());
    });
    expect(write).toHaveBeenCalledTimes(i);
    expect(write).toHaveBeenCalledWith("#00abcd");
    act(() => vi.advanceTimersByTime(1500));
    expect(screen.getByText("Copied #00abcd").getAttribute("role")).toBe("status");
  }
  act(() => vi.advanceTimersByTime(500));
  expect(screen.queryByText("Copied #00abcd")).toBeNull();
});

it("copies with Enter and Space without rolling in either mode", async () => {
  const user = userEvent.setup();
  const write = vi.spyOn(navigator.clipboard, "writeText");
  vi.spyOn(Math, "random").mockReturnValueOnce(0).mockReturnValue(0.5);
  render(<App />);
  const color = "#000000";
  await user.tab();
  await user.tab();
  expect(document.activeElement).toBe(copyButton());
  await user.keyboard("{Enter}");
  expect(write).toHaveBeenCalledWith(color);
  await user.click(screen.getByText("Start Rainbow Hunt"));
  copyButton().focus();
  await user.keyboard(" ");
  expect(write).toHaveBeenCalledTimes(2);
  expect(write).toHaveBeenLastCalledWith(color);
  expect(screen.getByText(color)).toBeTruthy();
  expect(screen.getByText("0 rolls")).toBeTruthy();
});

it("selects only the code when copying fails and clears feedback on roll", async () => {
  const user = userEvent.setup();
  vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));
  vi.spyOn(Math, "random").mockReturnValueOnce(0).mockReturnValue(0.5);
  render(<App />);
  const code = screen.getByText(/^#[a-f0-9]{6}$/);
  await user.click(copyButton());
  expect(window.getSelection()?.toString()).toBe(code.textContent);
  expect(code.isConnected).toBe(true);
  expect(screen.getByText(/Copy failed/)).toBeTruthy();
  await user.click(screen.getByText("Click Me"));
  expect(screen.queryByText(/Copy failed/)).toBeNull();
});

it("clears success and ignores late failures after a roll", async () => {
  const user = userEvent.setup();
  const write = vi.spyOn(navigator.clipboard, "writeText");
  vi.spyOn(Math, "random").mockReturnValueOnce(0).mockReturnValue(0.5);
  render(<App />);
  await user.click(copyButton());
  expect(screen.getByText(/^Copied/)).toBeTruthy();
  let reject!: () => void;
  write.mockImplementationOnce(
    () =>
      new Promise<void>((_, fail) => {
        reject = fail;
      }),
  );
  await user.click(copyButton());
  await user.click(screen.getByText("Click Me"));
  await act(async () => reject());
  expect(screen.queryByText(/^Copied|Copy failed/)).toBeNull();
  expect(window.getSelection()?.toString()).toBe("");
});
