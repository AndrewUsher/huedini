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

it("copies the latest color globally without moving focus or adding a hunt roll", async () => {
  const user = userEvent.setup();
  const write = vi.spyOn(navigator.clipboard, "writeText");
  vi.spyOn(Math, "random").mockReturnValueOnce(0).mockReturnValue(0.5);
  render(<App />);
  await user.keyboard("c");
  expect(write).toHaveBeenCalledWith("#000000");
  await user.keyboard(" ");
  await user.click(screen.getByText("Start Rainbow Hunt"));
  const focused = document.activeElement;
  await user.keyboard("c");
  expect(write).toHaveBeenLastCalledWith("#800000");
  expect(document.activeElement).toBe(focused);
  expect(screen.getByText("0 rolls")).toBeTruthy();
  expect(screen.getByText("Copied #800000")).toBeTruthy();
});

it("leaves modified, repeated, composing and editable keystrokes alone", () => {
  userEvent.setup();
  const write = vi.spyOn(navigator.clipboard, "writeText");
  render(
    <>
      <App />
      <input />
      <textarea />
      <select />
      <div contentEditable />
    </>,
  );
  for (const flag of ["ctrlKey", "metaKey", "shiftKey", "altKey", "repeat", "isComposing"]) {
    expect(fireEvent.keyDown(document.body, { key: "c", [flag]: true })).toBe(true);
  }
  for (const field of document.querySelectorAll("input,textarea,select,[contenteditable]")) {
    fireEvent.keyDown(field, { key: "c" });
  }
  expect(write).not.toHaveBeenCalled();
});

it("remembers disabling C while keeping the copy button usable", async () => {
  const user = userEvent.setup();
  const write = vi.spyOn(navigator.clipboard, "writeText");
  const view = render(<App />);
  await user.click(screen.getByRole("button", { name: "C shortcut", pressed: true }));
  view.unmount();
  render(<App />);
  expect(copyButton().hasAttribute("aria-keyshortcuts")).toBe(false);
  expect(screen.getByText("Press Space to generate")).toBeTruthy();
  await user.keyboard("c");
  expect(write).not.toHaveBeenCalled();
  await user.click(copyButton());
  await user.click(screen.getByRole("button", { name: "C shortcut", pressed: false }));
  await user.keyboard("c");
  expect(write).toHaveBeenCalledTimes(2);
});
