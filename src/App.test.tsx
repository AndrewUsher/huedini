// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { App } from "./App";
import { ColorCode } from "./ColorCode";

vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

HTMLElement.prototype.scrollIntoView = vi.fn();
HTMLElement.prototype.hasPointerCapture = () => false;

function selectTab(name: string) {
  fireEvent.mouseDown(screen.getByRole("tab", { name }), { button: 0 });
}

afterEach(() => {
  cleanup();
  history.replaceState(null, "", "/");
  localStorage.clear();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it.each([
  ["#ffffff", "black"],
  ["#000000", "white"],
  ["#ffff00", "black"],
  ["#808080", "black"],
  ["#757575", "white"],
  ["#767676", "black"],
])("uses the higher-contrast foreground on %s in both modes", (background, foreground) => {
  history.replaceState(null, "", "/" + background);
  render(<App />);
  const main = screen.getByRole("main");
  expect(main.style.color).toBe(foreground);
  selectTab("Games");
  fireEvent.click(screen.getByText("Start Rainbow Hunt"));
  expect(main.style.color).toBe(foreground);
});

function copyButton() {
  return screen.getByRole("button", { name: "Copy hex code" });
}

it("copies the full code and restarts the two-second confirmation", async () => {
  vi.useFakeTimers();
  userEvent.setup();
  const write = vi.spyOn(navigator.clipboard, "writeText");
  render(<ColorCode format="hex" color="#00abcd" />);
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
  selectTab("Games");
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
  await user.click(screen.getByText("Generate color"));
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
  await user.click(screen.getByText("Generate color"));
  await act(async () => reject());
  expect(screen.queryByText(/^Copied|Copy failed/)).toBeNull();
  expect(window.getSelection()?.toString()).toBe("");
});

it("copies the latest color globally without moving focus or adding a hunt roll", async () => {
  const user = userEvent.setup();
  const write = vi.spyOn(navigator.clipboard, "writeText");
  vi.spyOn(Math, "random").mockReturnValueOnce(0).mockReturnValue(0.5);
  render(<App />);
  expect(copyButton().getAttribute("aria-keyshortcuts")).toBe("C");
  await user.keyboard("c");
  expect(write).toHaveBeenCalledWith("#000000");
  await user.keyboard(" ");
  selectTab("Games");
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
  for (const field of document.querySelectorAll(
    'input:not([type="radio"]),textarea,select,[contenteditable]',
  )) {
    fireEvent.keyDown(field, { key: "c" });
  }
  expect(write).not.toHaveBeenCalled();
});

it("changes and copies formats by keyboard without rolling during a hunt", async () => {
  const user = userEvent.setup();
  const write = vi.spyOn(navigator.clipboard, "writeText");
  vi.spyOn(Math, "random").mockReturnValue(0x336699 / 0x1000000);
  render(<App />);
  selectTab("Games");
  await user.click(screen.getByText("Start Rainbow Hunt"));
  const main = screen.getByRole("main");
  const background = main.style.backgroundColor;
  copyButton().focus();
  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Copy link" }));
  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole("radio", { name: "HEX" }));
  await user.keyboard("{ArrowRight} c");
  expect(write).toHaveBeenLastCalledWith("rgb(51 102 153)");
  expect(screen.getByText("Copied rgb(51 102 153)")).toBeTruthy();
  await user.keyboard("{ArrowRight}");
  expect(screen.queryByText(/^Copied/)).toBeNull();
  await user.click(screen.getByRole("button", { name: "Copy hsl code" }));
  expect(write).toHaveBeenLastCalledWith("hsl(210 50% 40%)");
  expect(main.style.backgroundColor).toBe(background);
  expect(screen.getByText("0 rolls")).toBeTruthy();
});

it("keeps the format across rolls and remounts", async () => {
  const user = userEvent.setup();
  vi.spyOn(Math, "random").mockReturnValueOnce(0).mockReturnValue(0.5);
  const view = render(<App />);
  await user.click(screen.getByText("RGB"));
  expect(screen.getByText("rgb(0 0 0)")).toBeTruthy();
  await user.click(screen.getByText("Generate color"));
  expect(screen.getByText("rgb(128 0 0)")).toBeTruthy();
  view.unmount();
  render(<App />);
  expect(screen.getByText("rgb(128 0 0)")).toBeTruthy();
});

it("falls back to hex for invalid preferences and works without storage", async () => {
  const user = userEvent.setup();
  localStorage.setItem("color-format", "invalid");
  const view = render(<App />);
  expect(copyButton()).toBeTruthy();
  view.unmount();
  const blocked = () => {
    throw new Error("blocked");
  };
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
  render(<App />);
  expect(copyButton()).toBeTruthy();
  await user.click(screen.getByText("HSL"));
  expect(screen.getByText(/^hsl\(/)).toBeTruthy();
});

it.each(["success", "failure"])("ignores late copy %s after changing format", async (outcome) => {
  const user = userEvent.setup();
  let finish!: () => void;
  vi.spyOn(navigator.clipboard, "writeText").mockImplementationOnce(
    () =>
      new Promise<void>((resolve, reject) => {
        finish = outcome === "success" ? resolve : reject;
      }),
  );
  render(<App />);
  await user.click(copyButton());
  await user.click(screen.getByText("RGB"));
  await act(async () => finish());
  expect(screen.queryByText(/^(Copied|Copy failed)/)).toBeNull();
  expect(window.getSelection()?.toString()).toBe("");
});

it("keeps edits local until a valid hex submission and leaves shortcuts alone", async () => {
  const user = userEvent.setup();
  const write = vi.spyOn(navigator.clipboard, "writeText");
  vi.spyOn(Math, "random").mockReturnValueOnce(0).mockReturnValue(0.5);
  render(<App />);
  const field = screen.getByRole("textbox", { name: /Custom color/ });
  const main = screen.getByRole("main");
  const original = main.style.backgroundColor;
  await user.type(field, "c c{Enter}");
  expect(write).not.toHaveBeenCalled();
  expect(main.style.backgroundColor).toBe(original);
  expect(screen.getByText("#000000")).toBeTruthy();
  expect(screen.getByRole("alert").textContent).toContain("3 or 6 hex digits");
  await user.clear(field);
  await user.paste("#3C9");
  expect(screen.queryByRole("alert")).toBeNull();
  expect(main.style.backgroundColor).toBe(original);
  await user.keyboard("{Enter}");
  expect(screen.getByText("#33cc99")).toBeTruthy();
  expect(main.style.backgroundColor).toBe("rgb(51, 204, 153)");
  await user.click(screen.getByText("Generate color"));
  expect(screen.getByText("#800000")).toBeTruthy();
});

it("copies a custom color in the selected format and starts a hunt with zero rolls", async () => {
  const user = userEvent.setup();
  const write = vi.spyOn(navigator.clipboard, "writeText");
  render(<App />);
  await user.click(screen.getByText("RGB"));
  await user.type(screen.getByRole("textbox", { name: /Custom color/ }), "336699");
  await user.click(screen.getByRole("button", { name: "Apply" }));
  await user.click(screen.getByRole("button", { name: "Copy rgb code" }));
  expect(write).toHaveBeenCalledWith("rgb(51 102 153)");
  selectTab("Games");
  await user.click(screen.getByText("Start Rainbow Hunt"));
  expect(screen.queryByRole("textbox", { name: /Custom color/ })).toBeNull();
  expect(screen.getByText("0 rolls")).toBeTruthy();
});

it.each(["rgb(51 102 153)", "hsl(210 50% 40%)"])(
  "applies pasted %s while displaying HEX",
  async (input) => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("textbox", { name: /Custom color/ }));
    await user.paste(input);
    await user.keyboard("{Enter}");
    expect(screen.getByText("#336699")).toBeTruthy();
    expect(screen.getByRole("main").style.backgroundColor).toBe("rgb(51, 102, 153)");
  },
);

it("revisits colors in the selected format without generating or counting hunt rolls", async () => {
  const user = userEvent.setup();
  const random = vi.spyOn(Math, "random").mockReturnValueOnce(0).mockReturnValue(0.5);
  render(<App />);
  const back = screen.getByRole<HTMLButtonElement>("button", { name: "Back" });
  const forward = screen.getByRole<HTMLButtonElement>("button", { name: "Forward" });
  expect(back.disabled).toBe(true);
  expect(forward.disabled).toBe(true);
  await user.type(screen.getByRole("textbox", { name: /Custom color/ }), "369{Enter}");
  selectTab("Games");
  await user.click(screen.getByText("Start Rainbow Hunt"));
  await user.click(screen.getByText("Generate color"));
  await user.click(screen.getByText("RGB"));
  random.mockClear();
  await user.click(back);
  expect(screen.getByText("rgb(51 102 153)")).toBeTruthy();
  expect(screen.getByRole("main").style.backgroundColor).toBe("rgb(51, 102, 153)");
  await user.click(forward);
  expect(screen.getByText("rgb(128 0 0)")).toBeTruthy();
  expect(forward.disabled).toBe(true);
  expect(random).not.toHaveBeenCalled();
  expect(screen.getByText("1 roll")).toBeTruthy();
});

it("keeps 30 entries and replaces the forward branch on a new roll", () => {
  let value = 0;
  vi.spyOn(Math, "random").mockImplementation(() => value++ / 0x1000000);
  render(<App />);
  const back = screen.getByRole<HTMLButtonElement>("button", { name: "Back" });
  const forward = screen.getByRole<HTMLButtonElement>("button", { name: "Forward" });
  for (let i = 0; i < 30; i++) fireEvent.keyDown(document.body, { key: " " });
  for (let i = 0; i < 29; i++) fireEvent.click(back);
  expect(screen.getByText("#000001")).toBeTruthy();
  expect(back.disabled).toBe(true);
  expect(forward.disabled).toBe(false);
  fireEvent.click(screen.getByText("Generate color"));
  expect(screen.getByText("#00001f")).toBeTruthy();
  expect(forward.disabled).toBe(true);
  fireEvent.click(back);
  expect(screen.getByText("#000001")).toBeTruthy();
});

it("restores newest favorites first and persists both ways of removing them", async () => {
  const user = userEvent.setup();
  vi.spyOn(Math, "random").mockReturnValueOnce(0).mockReturnValue(0.5);
  const view = render(<App />);
  await user.click(screen.getByText("Save favorite"));
  await user.click(screen.getByText("Generate color"));
  await user.click(screen.getByText("Save favorite"));
  view.unmount();
  render(<App />);
  expect(screen.getAllByRole("button", { name: /^Use #/ }).map((button) => button.title)).toEqual([
    "#800000",
    "#000000",
  ]);
  await user.click(screen.getByRole("button", { name: "Remove #000000 from favorites" }));
  expect(screen.getByText("#800000")).toBeTruthy();
  await user.click(screen.getByText("Remove favorite"));
  expect(screen.queryByRole("button", { name: /^Use #/ })).toBeNull();
  expect(localStorage.getItem("color-favorites")).toBe("[]");
});

it("normalizes stored favorites and recalls them once without rolling or changing format", async () => {
  const user = userEvent.setup();
  localStorage.setItem("color-favorites", JSON.stringify(["#ABC", null, "bad value", "#aabbcc"]));
  vi.spyOn(Math, "random").mockReturnValue(0);
  render(<App />);
  await user.click(screen.getByText("RGB"));
  selectTab("Games");
  await user.click(screen.getByText("Start Rainbow Hunt"));
  selectTab("Color");
  const swatch = screen.getByRole("button", { name: /^Use #/ });
  swatch.focus();
  await user.keyboard("{Enter} ");
  expect(screen.getByText("rgb(170 187 204)")).toBeTruthy();
  expect(screen.getByText("Remove favorite")).toBeTruthy();
  expect(screen.getByText("0 rolls")).toBeTruthy();
  await user.click(screen.getByText("Back"));
  expect(screen.getByText("rgb(0 0 0)")).toBeTruthy();
});

it.each(["getItem", "setItem"] as const)(
  "keeps favorites in memory when %s fails",
  async (method) => {
    const user = userEvent.setup();
    vi.spyOn(Storage.prototype, method).mockImplementation(() => {
      throw new Error("blocked");
    });
    render(<App />);
    await user.click(screen.getByText("Save favorite"));
    expect(screen.getByText(/only for this session/)).toBeTruthy();
    expect(screen.getByRole("button", { name: /^Use #/ })).toBeTruthy();
    await user.click(screen.getByText("Remove favorite"));
    expect(screen.queryByRole("button", { name: /^Use #/ })).toBeNull();
  },
);

it.each(["#abc", "#12345g", "#12345678", ""])("falls back to a random color for %s", (hash) => {
  history.replaceState(null, "", "/" + hash);
  vi.spyOn(Math, "random").mockReturnValue(0.5);
  render(<App />);
  expect(screen.getByText("#800000")).toBeTruthy();
});

it("opens a shared shade and copies the current shade in hex without navigating", async () => {
  const user = userEvent.setup();
  history.replaceState(null, "", "/colors/?a=1#00AbCd");
  vi.spyOn(Math, "random").mockReturnValue(0);
  render(<App />);
  expect(screen.getByText("#00abcd")).toBeTruthy();
  await user.click(screen.getByText("RGB"));
  await user.click(screen.getByText("Generate color"));
  await user.click(screen.getByText("Copy link"));
  expect(await navigator.clipboard.readText()).toBe(location.origin + "/colors/?a=1#000000");
  expect(location.hash).toBe("#00AbCd");
  expect(screen.getByText("Link copied")).toBeTruthy();
  await user.click(screen.getByText("Back"));
  expect(screen.getByText("rgb(0 171 205)")).toBeTruthy();
});

it("selects the shared URL when clipboard access fails", async () => {
  const user = userEvent.setup();
  vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));
  history.replaceState(null, "", "/#123456");
  render(<App />);
  await user.click(screen.getByText("Copy link"));
  const input = screen.getByLabelText<HTMLInputElement>("Color link");
  expect(input.value.slice(input.selectionStart!, input.selectionEnd!)).toBe(location.href);
});

it("checks both AA sizes as the text and background colors change", () => {
  history.replaceState(null, "", "/#ffffff");
  vi.spyOn(Math, "random").mockReturnValue(0xff0000 / 0x1000000);
  render(<App />);
  selectTab("Palette");
  expect(screen.getByText("Contrast ratio 21:1")).toBeTruthy();
  expect(screen.getByRole("row", { name: /^Normal Pass / })).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Text color"), { target: { value: "#ff0000" } });
  const preview = screen.getByText("A splash of color").parentElement!;
  expect(preview.style.color).toBe("rgb(255, 0, 0)");
  expect(screen.getByText("Contrast ratio 4:1")).toBeTruthy();
  expect(screen.getByRole("row", { name: /^Normal Fail / })).toBeTruthy();
  expect(screen.getByRole("row", { name: /^Large Pass / })).toBeTruthy();
  fireEvent.click(screen.getByText("Generate color"));
  expect(preview.style.backgroundColor).toBe(preview.style.color);
  expect(screen.getByText("Contrast ratio 1:1")).toBeTruthy();
  expect(screen.getByRole("row", { name: /^Large Fail / })).toBeTruthy();
});

it("uses current limits for click and Space, wraps hue and resets to RGB", () => {
  const random = vi.spyOn(Math, "random").mockReturnValue(0);
  render(<App />);
  selectTab("Color");
  function set(name: string, value: string) {
    fireEvent.change(screen.getByLabelText(name), { target: { value } });
  }
  set("hue from", "300");
  set("hue to", "59");
  set("saturation from", "100");
  set("lightness from", "50");
  set("lightness to", "50");
  fireEvent.click(screen.getByText("Generate color"));
  expect(screen.getByText("#ff00ff")).toBeTruthy();
  random.mockReturnValue(0.5);
  fireEvent.keyDown(document.body, { key: " " });
  expect(screen.getByText("#ff0000")).toBeTruthy();
  set("lightness to", "49");
  expect(screen.getByRole("alert")).toBeTruthy();
  random.mockClear();
  fireEvent.keyDown(document.body, { key: " " });
  expect(random).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("Reset range"));
  fireEvent.keyDown(document.body, { key: " " });
  expect(screen.getByText("#800000")).toBeTruthy();
});

it("keeps the original and its harmony in hex across rolls and history", async () => {
  const user = userEvent.setup();
  history.replaceState(null, "", "/#ff0000");
  vi.spyOn(Math, "random").mockReturnValue(0.5);
  render(<App />);
  await user.click(screen.getByText("RGB"));
  selectTab("Palette");
  const selector = screen.getByRole("combobox", { name: "Palette" });
  const swatches = () => screen.getByRole("list", { name: /palette/ }).textContent;
  expect(swatches()).toBe("Original\n#ff0000+180°\n#00ffff");
  await user.click(selector);
  await user.click(screen.getByRole("option", { name: "Analogous" }));
  expect(swatches()).toBe("Original\n#ff0000-30°\n#ff0080+30°\n#ff8000");
  await user.click(selector);
  await user.click(screen.getByRole("option", { name: "Triadic" }));
  expect(swatches()).toBe("Original\n#ff0000-120°\n#0000ff+120°\n#00ff00");
  await user.click(screen.getByText("Generate color"));
  expect(swatches()).toBe("Original\n#800000-120°\n#000080+120°\n#008000");
  await user.click(screen.getByText("Back"));
  expect(swatches()).toContain("Original\n#ff0000");
});

it("explains why gray swatches match", () => {
  history.replaceState(null, "", "/#808080");
  render(<App />);
  selectTab("Palette");
  expect(screen.getAllByText(/° #808080/)).toHaveLength(1);
  expect(screen.getByText(/Gray has no saturation/)).toBeTruthy();
});

it("centers the scale on the selected tint or shade and follows history", async () => {
  const user = userEvent.setup();
  location.hash = "#ff0000";
  render(<App />);
  selectTab("Palette");
  const scale = screen.getByRole("group", { name: "Color scale" });
  expect(Array.from(scale.children, (row) => row.textContent?.slice(-7))).toEqual([
    "#ffcccc",
    "#ff9999",
    "#ff6666",
    "#ff3333",
    "#ff0000",
    "#cc0000",
    "#990000",
    "#660000",
    "#330000",
  ]);
  await user.click(screen.getByText("20% white #ff3333"));
  expect(screen.getByText("Base #ff3333")).toBeTruthy();
  await user.click(screen.getByText("20% black #cc2929"));
  expect(screen.getByText("Base #cc2929")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Back" }));
  expect(screen.getByText("Base #ff3333")).toBeTruthy();
});

it("exports the live gradient without changing the current color or history", async () => {
  const user = userEvent.setup();
  history.replaceState(null, "", "/#336699");
  render(<App />);
  await user.click(screen.getByRole("tab", { name: "Export" }));
  const preview = screen.getByRole("img", { name: /Gradient from/ });
  function checkGradient(angle: number, end: string) {
    const gradient = `linear-gradient(${angle}deg, #336699, ${end})`;
    const exported = document.createElement("div");
    exported.style.cssText = screen.getByText(`background-image: ${gradient};`).textContent!;
    expect(exported.style.backgroundImage).toBeTruthy();
    expect(preview.style.backgroundImage).toBe(exported.style.backgroundImage);
  }
  checkGradient(135, "#ffffff");
  fireEvent.input(screen.getByLabelText("Second color"), { target: { value: "#ffcc00" } });
  checkGradient(135, "#ffcc00");
  fireEvent.keyDown(screen.getByRole("slider", { name: "Angle" }), { key: "Home" });
  checkGradient(0, "#ffcc00");
  await user.click(screen.getByRole("tab", { name: "Color" }));
  expect(screen.getByText("#336699")).toBeTruthy();
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Back" }).disabled).toBe(true);
});

it.each([
  ["Portrait", 2304, 4096],
  ["Landscape", 4096, 2304],
  ["Square", 2048, 2048],
] as const)("downloads a %s wallpaper using the current color", (orientation, width, height) => {
  const context = { fillStyle: "", fillRect: vi.fn() };
  const getContext = vi
    .spyOn(HTMLCanvasElement.prototype, "getContext")
    .mockReturnValue(context as unknown as CanvasRenderingContext2D);
  const encode = vi
    .spyOn(HTMLCanvasElement.prototype, "toDataURL")
    .mockReturnValue("data:image/png;base64,AAAA");
  const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  history.replaceState(null, "", "/#00abcd");
  render(<App />);
  fireEvent.click(screen.getByText("RGB"));
  selectTab("Export");
  fireEvent.click(
    within(screen.getByRole("group", { name: "Solid PNG" })).getByRole("button", {
      name: `${orientation} ${width} × ${height} px`,
    }),
  );
  expect(getContext.mock.contexts[0]).toMatchObject({ width, height });
  expect(context.fillStyle).toBe("#00abcd");
  expect(context.fillRect).toHaveBeenCalledWith(0, 0, width, height);
  expect(encode).toHaveBeenCalledWith("image/png");
  expect(click.mock.contexts[0]).toMatchObject({
    download: `00abcd-${width}x${height}.png`,
    href: "data:image/png;base64,AAAA",
  });
});

it("downloads the current gradient with CSS angles and both colors", () => {
  const fill = { addColorStop: vi.fn() };
  const context = { createLinearGradient: vi.fn(() => fill), fillRect: vi.fn(), fillStyle: "" };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    context as unknown as CanvasRenderingContext2D,
  );
  vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue("data:image/png;base64,AAAA");
  const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  history.replaceState(null, "", "/#336699");
  render(<App />);
  selectTab("Export");
  fireEvent.input(screen.getByLabelText("Second color"), { target: { value: "#ffcc00" } });
  for (let i = 0; i < 9; i++)
    fireEvent.keyDown(screen.getByRole("slider", { name: "Angle" }), { key: "PageDown" });
  fireEvent.click(
    within(screen.getByRole("group", { name: "Gradient PNG" })).getByRole("button", {
      name: "Landscape 4096 × 2304 px",
    }),
  );
  expect(context.createLinearGradient).toHaveBeenCalledWith(
    ...[448, 2752, 3648, -448].map((n) => expect.closeTo(n)),
  );
  expect(fill.addColorStop.mock.calls).toEqual([
    [0, "#336699"],
    [1, "#ffcc00"],
  ]);
  expect(context.fillStyle).toBe(fill);
  expect(context.fillRect).toHaveBeenCalledWith(0, 0, 4096, 2304);
  expect(click.mock.contexts[0]).toMatchObject({ download: "336699-ffcc00-45deg-4096x2304.png" });
});

it.each(["image/png", "image/jpeg"])("samples scaled local %s pixels into history", (type) => {
  const create = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:photo");
  const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
  const context = {
    drawImage: vi.fn(),
    getImageData: vi
      .fn()
      .mockReturnValueOnce({ data: [0, 0, 0, 0] })
      .mockReturnValue({ data: [1, 128, 255, type === "image/png" ? 128 : 255] }),
  };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    context as unknown as CanvasRenderingContext2D,
  );
  history.replaceState(null, "", "/#123456");
  render(<App />);
  const input = screen.getByLabelText(/Choose a PNG/);
  const file = new File(["photo"], "photo", { type });
  fireEvent.change(input, { target: { files: [file] } });
  expect(create).toHaveBeenCalledWith(file);
  const image = screen.getByAltText(/Select a pixel/);
  Object.defineProperties(image, { naturalWidth: { value: 800 }, naturalHeight: { value: 400 } });
  vi.spyOn(image, "getBoundingClientRect").mockReturnValue(new DOMRect(20, 50, 300, 150));
  fireEvent.click(image, { clientX: 20, clientY: 50 });
  expect(screen.getByText(/That pixel is fully transparent/)).toBeTruthy();
  expect(screen.getByText("Back").hasAttribute("disabled")).toBe(true);
  fireEvent.click(image, { clientX: 221, clientY: 151 });
  expect(context.drawImage).toHaveBeenLastCalledWith(image, 536, 269, 1, 1, 0, 0, 1, 1);
  expect(screen.getByText("#0180ff")).toBeTruthy();
  fireEvent.click(screen.getByText("Back"));
  expect(screen.getByText("#123456")).toBeTruthy();
  fireEvent.focus(image);
  fireEvent.keyDown(image, { key: "ArrowRight" });
  fireEvent.keyDown(image, { key: "ArrowUp" });
  expect(screen.getByText("Pixel 537, 268: #0180ff")).toBeTruthy();
  expect(screen.getByText("#123456")).toBeTruthy();
  fireEvent.keyDown(image, { key: "Enter" });
  fireEvent.keyDown(image, { key: "Enter", repeat: true });
  expect(screen.getByText("#0180ff")).toBeTruthy();
  fireEvent.click(screen.getByText("Back"));
  expect(screen.getByText("#123456")).toBeTruthy();
  fireEvent.click(screen.getByText("Remove image"));
  expect(revoke).toHaveBeenCalledWith("blob:photo");
});

it("restores wrapped presets independently of the current range", () => {
  const view = render(<App />);
  fireEvent.click(screen.getByText("Range presets"));
  for (const [name, value] of [
    ["hue from", "340"],
    ["hue to", "20"],
    ["Preset name", "Reds"],
  ])
    fireEvent.change(screen.getByLabelText(name), { target: { value } });
  fireEvent.click(screen.getByText("Save preset"));
  fireEvent.click(screen.getByText("Reset range"));
  view.unmount();
  render(<App />);
  fireEvent.click(screen.getByText("Range presets"));
  fireEvent.click(screen.getByText("Reds"));
  expect(screen.getByLabelText<HTMLInputElement>("hue from").value).toBe("340");
  expect(screen.getByLabelText<HTMLInputElement>("hue to").value).toBe("20");
  expect(screen.getByText("Back").hasAttribute("disabled")).toBe(true);
  fireEvent.click(screen.getByLabelText("Delete Reds"));
  expect(screen.queryByText("Reds")).toBeNull();
});
it("runs one opt-in slideshow timer and restarts the countdown on interval changes", () => {
  vi.useFakeTimers();
  history.replaceState(null, "", "/#ffffff");
  const random = vi.spyOn(Math, "random").mockReturnValue(0);
  render(<App />);
  const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms));
  tick(60000);
  expect(random).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("Start slideshow"));
  tick(4999);
  expect(random).not.toHaveBeenCalled();
  tick(1);
  expect(screen.getByText("#000000")).toBeTruthy();
  tick(2000);
  fireEvent.keyDown(screen.getByRole("combobox", { name: "Slideshow interval" }), { key: "1" });
  tick(9999);
  expect(random).toHaveBeenCalledTimes(1);
  tick(10001);
  expect(random).toHaveBeenCalledTimes(3);
  fireEvent.click(screen.getByText("Pause slideshow"));
  tick(30000);
  expect(random).toHaveBeenCalledTimes(3);
});

it("stops playback when hidden or entering a hunt", () => {
  vi.useFakeTimers();
  const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  render(<App />);
  const random = vi.spyOn(Math, "random");
  fireEvent.click(screen.getByText("Start slideshow"));
  hidden.mockReturnValue(true);
  fireEvent(document, new Event("visibilitychange"));
  hidden.mockReturnValue(false);
  fireEvent(document, new Event("visibilitychange"));
  act(() => vi.advanceTimersByTime(10000));
  expect(random).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("Start slideshow"));
  selectTab("Games");
  fireEvent.click(screen.getByText("Start Rainbow Hunt"));
  act(() => vi.advanceTimersByTime(10000));
  expect(screen.getByText("0 rolls")).toBeTruthy();
  expect(random).not.toHaveBeenCalled();
});

it("suspends automatic rolls for invalid limits and uses the corrected range", () => {
  vi.useFakeTimers();
  render(<App />);
  fireEvent.click(screen.getByText("Start slideshow"));
  selectTab("Color");
  const lightness = screen.getByLabelText("lightness to");
  fireEvent.change(lightness, { target: { value: "" } });
  const random = vi.spyOn(Math, "random");
  act(() => vi.advanceTimersByTime(5000));
  expect(random).not.toHaveBeenCalled();
  fireEvent.change(lightness, { target: { value: "0" } });
  act(() => vi.advanceTimersByTime(5000));
  expect(screen.getByText("#000000")).toBeTruthy();
});

it("keeps the optional paint name separate from the formatted code", async () => {
  const user = userEvent.setup();
  const write = vi.spyOn(navigator.clipboard, "writeText");
  history.replaceState(null, "", "/#808080");
  vi.spyOn(Math, "random").mockReturnValue(0);
  render(<App />);
  const toggle = screen.getByText("Paint name");
  expect(toggle.closest("details")?.open).toBe(false);
  await user.click(toggle);
  const caption = screen.getByText("Slightly Damp Newspaper");
  await user.click(screen.getByText("RGB"));
  expect(caption.textContent).toBe("Slightly Damp Newspaper");
  await user.click(screen.getByRole("button", { name: "Copy rgb code" }));
  expect(write).toHaveBeenCalledWith("rgb(128 128 128)");
  await user.click(screen.getByText("Generate color"));
  expect(toggle.closest("details")?.open).toBe(true);
  expect(caption.textContent).toBe("Midnight Newspaper");
  await user.click(screen.getByText("Back"));
  expect(caption.textContent).toBe("Slightly Damp Newspaper");
});

it("restores the pixel pet when revisiting a color", async () => {
  const user = userEvent.setup();
  history.replaceState(null, "", "/#112244");
  vi.spyOn(Math, "random").mockReturnValue(0);
  render(<App />);
  const paths = () =>
    Array.from(screen.getByRole("img", { name: "Pixel pet" }).querySelectorAll("path"), (path) =>
      path.getAttribute("d"),
    );
  const pet = paths();
  await user.click(screen.getByText("RGB"));
  expect(paths()).toEqual(pet);
  await user.click(screen.getByText("Generate color"));
  expect(paths()).not.toEqual(pet);
  await user.click(screen.getByText("Back"));
  expect(paths()).toEqual(pet);
});

it("locks each hex guess, scores five rounds and resets on replay", () => {
  history.replaceState(null, "", "/#123456");
  vi.spyOn(Math, "random").mockReturnValue(0.5);
  render(<App />);
  selectTab("Games");
  fireEvent.click(screen.getByText("Start Guess the Hex"));
  expect(screen.queryByRole("button", { name: /Copy/ })).toBeNull();
  expect(fireEvent.keyDown(document.body, { key: "c" })).toBe(true);
  expect(fireEvent.keyDown(document.body, { key: " " })).toBe(true);
  for (let game = 0; game < 2; game++) {
    for (let round = 1; round <= 5; round++) {
      expect(screen.getByText(`Round ${round} of 5`)).toBeTruthy();
      expect(screen.getByRole("status").textContent).toBe("");
      const choices = screen.getAllByRole<HTMLButtonElement>("button", { name: /^#[0-9a-f]{6}$/ });
      expect(choices).toHaveLength(3);
      expect(new Set(choices.map((choice) => choice.textContent)).size).toBe(3);
      const matches = choices.filter((choice) => {
        const sample = document.createElement("div");
        sample.style.backgroundColor = choice.textContent!;
        return sample.style.backgroundColor === screen.getByRole("main").style.backgroundColor;
      });
      expect(matches).toHaveLength(1);
      const correct = game === 0 && round <= 3;
      fireEvent.click(correct ? matches[0] : choices.find((choice) => choice !== matches[0])!);
      expect(choices.every((choice) => choice.disabled)).toBe(true);
      fireEvent.click(matches[0]);
      expect(screen.getByRole("status").textContent).toContain(
        `${correct ? "Correct!" : "Incorrect."} The answer is ${matches[0].textContent}.`,
      );
      if (round < 5) fireEvent.click(screen.getByText("Next round"));
    }
    expect(screen.getByText(`Final score ${game === 0 ? 3 : 0} of 5`)).toBeTruthy();
    expect(screen.getAllByText(/^Your pick/)).toHaveLength(game === 0 ? 2 : 5);
    if (game === 0) {
      fireEvent.click(screen.getByText("Play again"));
      expect(screen.queryByText("Missed rounds")).toBeNull();
    }
  }
  fireEvent.click(screen.getByText("Exit"));
  expect(screen.getByText("#123456")).toBeTruthy();
  expect(screen.getByText("Back").hasAttribute("disabled")).toBe(true);
});

it("brews a saved ingredient with a new roll and adds the potion to history", () => {
  history.replaceState(null, "", "/#ff0080");
  vi.spyOn(Math, "random").mockReturnValue(0x00ff80 / 0x1000000);
  render(<App />);
  selectTab("Palette");
  fireEvent.click(screen.getByText("Save first ingredient"));
  fireEvent.click(screen.getByText("Generate color"));
  expect(screen.getByText("Potion #808080")).toBeTruthy();
  const slider = screen.getByRole("slider", { name: "Mix" });
  for (let i = 0; i < 25; i++) fireEvent.keyDown(slider, { key: "ArrowLeft" });
  expect(screen.getByText("Potion #bf4080")).toBeTruthy();
  fireEvent.click(screen.getByText("Apply potion"));
  expect(screen.getByText("#bf4080")).toBeTruthy();
  fireEvent.click(screen.getByText("Back"));
  expect(screen.getByText("#00ff80")).toBeTruthy();
});

it("tracks missing stripes across hits, duplicates, misses, resume, refresh and restart", () => {
  history.replaceState(null, "", "/#000000");
  const random = vi.spyOn(Math, "random").mockReturnValue(0x00ff00 / 0x1000000);
  const app = render(<App />);
  const all = "Still needed: Red, Orange, Yellow, Green, Blue, Indigo, Violet";
  const remaining = "Still needed: Red, Orange, Yellow, Blue, Indigo, Violet";
  selectTab("Games");
  fireEvent.click(screen.getByText("Start Rainbow Hunt"));
  expect(screen.getByText(all)).toBeTruthy();
  fireEvent.click(screen.getByText("Generate color"));
  expect(screen.getByText(remaining)).toBeTruthy();
  fireEvent.click(screen.getByText("Generate color"));
  expect(screen.getByText(remaining)).toBeTruthy();
  random.mockReturnValue(0);
  fireEvent.click(screen.getByText("Generate color"));
  expect(screen.getByText(remaining)).toBeTruthy();
  fireEvent.click(screen.getByText("Exit"));
  expect(screen.queryByText(remaining)).toBeNull();
  fireEvent.click(screen.getByText("Resume Rainbow Hunt"));
  expect(screen.getByText(remaining)).toBeTruthy();
  app.unmount();
  render(<App />);
  expect(screen.getByText(remaining)).toBeTruthy();
  fireEvent.click(screen.getByText("Restart"));
  fireEvent.click(screen.getByText("Restart hunt"));
  expect(screen.getByText(all)).toBeTruthy();
});

it("replaces the last missing stripe with the victory message", () => {
  render(<App />);
  const random = vi.spyOn(Math, "random");
  selectTab("Games");
  fireEvent.click(screen.getByText("Start Rainbow Hunt"));
  for (const rgb of [0xff0000, 0xff8000, 0xffff00, 0x00ff00, 0x0000ff, 0x8000ff]) {
    random.mockReturnValue(rgb / 0x1000000);
    fireEvent.click(screen.getByText("Generate color"));
  }
  expect(screen.getByText("Still needed: Violet")).toBeTruthy();
  random.mockReturnValue(0xff00ff / 0x1000000);
  fireEvent.click(screen.getByText("Generate color"));
  expect(screen.queryByText(/^Still needed/)).toBeNull();
  expect(screen.getByText("Rainbow Complete!")).toBeTruthy();
});

it("explains the last hunt roll without rounding misses into the eligible range", () => {
  render(<App />);
  const random = vi.spyOn(Math, "random");
  selectTab("Games");
  fireEvent.click(screen.getByText("Start Rainbow Hunt"));
  fireEvent.click(screen.getByText("Color guide"));
  expect(screen.queryByText(/Last roll/)).toBeNull();
  function roll(hex: string) {
    random.mockReturnValue(parseInt(hex, 16) / 0x1000000);
    fireEvent.click(screen.getByText("Generate color"));
    expect(screen.getByText("Last roll · #" + hex)).toBeTruthy();
  }
  roll("9a5353");
  expect(screen.getByText("Saturation: 29.96% — below 30% minimum")).toBeTruthy();
  expect(screen.getByText("Too muted to collect.")).toBeTruthy();
  roll("414123");
  expect(screen.getByText("Hue: 60.00°")).toBeTruthy();
  expect(screen.getByText("Saturation: 30.00%")).toBeTruthy();
  expect(screen.getByText("You found Yellow!")).toBeTruthy();
  roll("4c0000");
  expect(screen.getByText("Lightness: 14.90% — below 15% minimum")).toBeTruthy();
  roll("ffb3b3");
  expect(screen.getByText("Lightness: 85.10% — above 85% maximum")).toBeTruthy();
  roll("000000");
  expect(screen.getByText("Hue: undefined (grayscale)")).toBeTruthy();
  expect(screen.getByText("Saturation: 0.00% — below 30% minimum")).toBeTruthy();
  expect(screen.getByText("Lightness: 0.00% — below 15% minimum")).toBeTruthy();
  fireEvent.click(screen.getByText("Back"));
  expect(screen.getByText("Last roll · #000000")).toBeTruthy();
  fireEvent.click(screen.getByText("Restart"));
  fireEvent.click(screen.getByText("Restart hunt"));
  expect(screen.queryByText(/Last roll/)).toBeNull();
});

it("downloads the same winning rainbow during celebration, after extra rolls and on refresh", () => {
  const strokes: string[] = [];
  const context = {
    strokeStyle: "",
    beginPath: vi.fn(),
    arc: vi.fn(),
    stroke() {
      strokes.push(this.strokeStyle);
    },
    fillRect: vi.fn(),
    fillText: vi.fn(),
  };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    context as unknown as CanvasRenderingContext2D,
  );
  const encode = vi
    .spyOn(HTMLCanvasElement.prototype, "toDataURL")
    .mockReturnValue("data:image/png;base64,AAAA");
  const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  const app = render(<App />);
  const random = vi.spyOn(Math, "random");
  selectTab("Games");
  fireEvent.click(screen.getByText("Start Rainbow Hunt"));
  const label = "Download rainbow PNG";
  expect(screen.queryByText(label)).toBeNull();
  const colors = ["#ff0000", "#ff8000", "#ffff00", "#00ff00", "#0000ff", "#8000ff", "#ff00ff"];
  function roll(hex: string) {
    random.mockReturnValue(parseInt(hex.slice(1), 16) / 0x1000000);
    fireEvent.click(screen.getByText("Generate color"));
  }
  ["#000000", ...colors.slice().reverse()].forEach(roll);
  const saved = localStorage.getItem("rainbow-hunt-v1");
  function verifyDownload() {
    strokes.length = 0;
    context.fillText.mockClear();
    fireEvent.click(screen.getByText(label));
    expect(strokes).toEqual(colors);
    const labels = context.fillText.mock.calls.map(([text]) => text);
    expect(labels.filter((text) => text.startsWith("#"))).toEqual(colors);
    expect(labels).toContain("8 rolls");
    expect(encode).toHaveBeenLastCalledWith("image/png");
    expect(encode.mock.contexts.at(-1)).toMatchObject({ width: 2400, height: 1600 });
    expect(click.mock.contexts.at(-1)).toMatchObject({ download: "rainbow-hunt-8-rolls.png" });
    expect(localStorage.getItem("rainbow-hunt-v1")).toBe(saved);
  }
  verifyDownload();
  roll("#ffffff");
  verifyDownload();
  app.unmount();
  render(<App />);
  verifyDownload();
  expect(click).toHaveBeenCalledTimes(3);
});

const winningColors = ["#ff0000", "#ff8000", "#ffff00", "#00ff00", "#0000ff", "#8000ff", "#ff00ff"];

function playRainbow() {
  const random = vi.spyOn(Math, "random");
  for (const hex of winningColors.slice().reverse()) {
    random.mockReturnValue(parseInt(hex.slice(1), 16) / 0x1000000);
    fireEvent.click(screen.getByText("Generate color"));
  }
}

it("keeps tied wins once each and clears only the gallery after confirmation", () => {
  const app = render(<App />);
  selectTab("Games");
  fireEvent.click(screen.getByText("Start Rainbow Hunt"));
  playRainbow();
  fireEvent.click(screen.getByText("Generate color"));
  app.unmount();
  render(<App />);
  expect(screen.getByText("Rainbow gallery (1)")).toBeTruthy();
  fireEvent.click(screen.getByText("Hunt Again"));
  playRainbow();
  fireEvent.click(screen.getByText("Exit"));
  const entries = document.querySelectorAll("summary time");
  expect(entries).toHaveLength(2);
  fireEvent.click(entries[0]);
  const entry = entries[0].closest("details")!;
  expect(entry.textContent).toContain("7 rolls");
  expect(Array.from(entry.querySelectorAll("code"), (code) => code.textContent)).toEqual(
    winningColors,
  );
  selectTab("Games");
  fireEvent.click(screen.getByText("Start Rainbow Hunt"));
  fireEvent.click(screen.getByText("Generate color"));
  const saved = localStorage.getItem("rainbow-hunt-v1");
  fireEvent.click(screen.getByText("Clear gallery"));
  fireEvent.click(screen.getByText("Cancel"));
  expect(screen.getByText("Rainbow gallery (2)")).toBeTruthy();
  fireEvent.click(screen.getByText("Clear gallery"));
  fireEvent.click(screen.getByText("Confirm clear"));
  expect(screen.getByText("Rainbow gallery (0)")).toBeTruthy();
  expect(localStorage.getItem("rainbow-gallery-v1")).toBeNull();
  expect(localStorage.getItem("rainbow-hunt-v1")).toBe(saved);
  expect(screen.getByText(/1 roll · Best 7/)).toBeTruthy();
});

it("keeps the newest ten valid wins in completion order", () => {
  const wins = Array.from({ length: 10 }, (_, i) => ({
    completedAt: 100 - i,
    rolls: 10 + i,
    colors: winningColors,
  }));
  localStorage.setItem(
    "rainbow-gallery-v1",
    JSON.stringify([null, { ...wins[0], colors: ["bad"] }, ...wins]),
  );
  render(<App />);
  selectTab("Games");
  fireEvent.click(screen.getByText("Start Rainbow Hunt"));
  playRainbow();
  const saved = JSON.parse(localStorage.getItem("rainbow-gallery-v1")!);
  expect(saved[0]).toMatchObject({ rolls: 7, colors: winningColors });
  expect(saved.slice(1)).toEqual(wins.slice(0, 9));
});

it("keeps playing with malformed gallery data and failed writes", () => {
  localStorage.setItem("rainbow-gallery-v1", "{");
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  render(<App />);
  selectTab("Games");
  fireEvent.click(screen.getByText("Start Rainbow Hunt"));
  playRainbow();
  expect(screen.getByText(/Couldn’t save gallery changes/)).toBeTruthy();
  fireEvent.click(screen.getByText("Hunt Again"));
  expect(screen.getByText(/0 rolls · Best 7/)).toBeTruthy();
});

it("preserves daily and standard rolls through mode changes, refresh and UTC midnight", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-31T23:59:59Z"));
  const app = render(<App />);
  const click = (label: string) => fireEvent.click(screen.getByText(label));
  selectTab("Games");
  click("Start Rainbow Hunt");
  click("Generate color");
  click("Exit");
  const standard = localStorage.getItem("rainbow-hunt-v1");
  click("Start Daily Rainbow Hunt · 2026-12-31 UTC");
  click("Generate color");
  expect(screen.getByText("#3f3f64")).toBeTruthy();
  click("Exit");
  click("Resume Rainbow Hunt");
  expect(screen.getByText("1 roll")).toBeTruthy();
  click("Exit");
  click("Resume Daily Rainbow Hunt · 2026-12-31 UTC");
  click("Generate color");
  expect(screen.getByText("#e372dd")).toBeTruthy();
  app.unmount();
  render(<App />);
  act(() => vi.advanceTimersByTime(1000));
  expect(screen.getByText("Daily Rainbow Hunt · 2026-12-31 UTC")).toBeTruthy();
  click("Start Daily Rainbow Hunt · 2027-01-01 UTC");
  click("Generate color");
  expect(screen.getByText("#080f40")).toBeTruthy();
  click("Resume Daily Rainbow Hunt · 2026-12-31 UTC");
  click("Generate color");
  expect(screen.getByText("#dff533")).toBeTruthy();
  expect(localStorage.getItem("rainbow-hunt-v1")).toBe(standard);
});

it("retains a completed daily without replacing a standard best or adding a gallery win", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2027-01-01T01:30:00Z"));
  const app = render(<App />);
  selectTab("Games");
  fireEvent.click(screen.getByText("Start Rainbow Hunt"));
  playRainbow();
  fireEvent.click(screen.getByText("Exit"));
  const standard = localStorage.getItem("rainbow-hunt-v1");
  fireEvent.click(screen.getByText("Start Daily Rainbow Hunt · 2027-01-01 UTC"));
  const roll = screen.getByText("Generate color") as HTMLButtonElement;
  for (let i = 0; i < 100 && !roll.disabled; i++) fireEvent.click(roll);
  expect(roll.disabled).toBe(true);
  const result = screen.getByText(/You collected all 7 colors/).textContent;
  expect(result).not.toContain("Best");
  expect(screen.queryByText("Hunt Again")).toBeNull();
  fireEvent.click(screen.getByText("Exit"));
  app.unmount();
  render(<App />);
  selectTab("Games");
  fireEvent.click(screen.getByText("View Daily Rainbow Hunt · 2027-01-01 UTC"));
  expect(screen.getByText(/You collected all 7 colors/).textContent).toBe(result);
  expect(screen.getByText("Rainbow gallery (1)")).toBeTruthy();
  expect(localStorage.getItem("rainbow-hunt-v1")).toBe(standard);
});

it("switches tools by keyboard without rolling or losing a draft", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.type(screen.getByRole("textbox", { name: /Custom color/ }), "abc");
  await user.click(screen.getByRole("tab", { name: "Color" }));
  await user.keyboard("{ArrowRight} ");
  expect(screen.getByRole("tab", { selected: true }).textContent).toBe("Palette");
  expect(screen.getByRole("tabpanel", { name: "Palette" })).toBeTruthy();
  expect(screen.queryByRole("textbox", { name: /Custom color/ })).toBeNull();
  await user.keyboard("{Home}");
  expect(screen.getByRole<HTMLInputElement>("textbox", { name: /Custom color/ }).value).toBe("abc");
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Back" }).disabled).toBe(true);
});
it("wraps square harmony hues and applies a swatch", async () => {
  history.replaceState(null, "", "/#0000ff");
  render(<App />);
  selectTab("Palette");
  const user = userEvent.setup();
  await user.click(screen.getByRole("combobox", { name: "Palette" }));
  await user.click(screen.getByRole("option", { name: "Square" }));
  await user.click(screen.getByRole("button", { name: "+180° #ffff00" }));
  expect(screen.getByText("#ffff00")).toBeTruthy();
  await user.click(screen.getByText("Back"));
  expect(screen.getByText("#0000ff")).toBeTruthy();
});
it("copies scale colors in display order", async () => {
  const user = userEvent.setup();
  render(<App />);
  selectTab("Palette");
  const scale = screen.getByRole("group", { name: "Color scale" });
  await user.click(screen.getByText("Copy scale CSS"));
  expect((await navigator.clipboard.readText()).match(/#[a-f0-9]{6}/g)).toEqual(
    scale.textContent?.match(/#[a-f0-9]{6}/g),
  );
});
it.each([
  ["#ffffff", "#000000"],
  ["#000000", "#ffffff"],
])("suggests readable text on %s", (background, expected) => {
  history.replaceState(null, "", "/" + background);
  render(<App />);
  selectTab("Palette");
  const input = screen.getByLabelText<HTMLInputElement>("Text color");
  fireEvent.change(input, { target: { value: background } });
  fireEvent.click(screen.getByText("Use " + expected + " · 21.00:1"));
  expect(input.value).toBe(expected);
});
it("jumps between duplicate history entries without discarding forward entries", () => {
  vi.spyOn(Math, "random").mockReturnValue(0);
  render(<App />);
  const roll = screen.getByText("Generate color");
  for (let i = 0; i < 31; i++) fireEvent.click(roll);
  fireEvent.click(screen.getByText("Recent colors (30)"));
  const entries = screen.getAllByRole("button", { name: /^History / });
  expect(entries).toHaveLength(30);
  fireEvent.click(entries[5]);
  fireEvent.click(screen.getByText("Forward"));
  expect(entries[6].getAttribute("aria-current")).toBe("true");
});
it("reflects remote favorites without writing them back", () => {
  history.replaceState(null, "", "/#ffffff");
  render(<App />);
  const save = vi.spyOn(Storage.prototype, "setItem");
  function sync(key: string | null, newValue: string | null) {
    fireEvent(window, new StorageEvent("storage", { key, newValue }));
  }
  sync("color-favorites", '["fff"]');
  sync("unrelated", null);
  expect(screen.getByText("Remove favorite")).toBeTruthy();
  sync("color-favorites", "[]");
  expect(screen.getByText("Save favorite")).toBeTruthy();
  sync("color-favorites", '["fff"]');
  sync(null, null);
  expect(screen.getByText("Save favorite")).toBeTruthy();
  expect(save).not.toHaveBeenCalled();
});
it("restores a removed favorite at its original index", () => {
  const original = '["#ffffff","#000000","#ff0000"]';
  localStorage.setItem("color-favorites", original);
  render(<App />);
  fireEvent.click(screen.getByLabelText("Remove #000000 from favorites"));
  fireEvent.click(screen.getByText("Undo"));
  expect(localStorage.getItem("color-favorites")).toBe(original);
});
it("cycles favorites in order and stops when only one remains", () => {
  vi.useFakeTimers();
  history.replaceState(null, "", "/#abcdef");
  localStorage.setItem("color-favorites", '["#112233","#445566"]');
  render(<App />);
  fireEvent.click(screen.getByLabelText("Play favorites"));
  fireEvent.click(screen.getByText("Start slideshow"));
  for (const hex of ["#112233", "#445566", "#112233"]) {
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByText(hex)).toBeTruthy();
  }
  fireEvent.click(screen.getByText("Remove favorite"));
  expect(screen.getByText("Start slideshow").hasAttribute("disabled")).toBe(true);
});
it("reopens the exported gradient link with matching CSS", async () => {
  const user = userEvent.setup();
  history.replaceState(null, "", "/#abcdef");
  const view = render(<App />);
  selectTab("Export");
  fireEvent.change(screen.getByLabelText("Second color"), { target: { value: "#123456" } });
  const css = screen.getByText(/background-image:/).textContent!;
  await user.click(screen.getByText("Copy gradient link"));
  const url = await navigator.clipboard.readText();
  view.unmount();
  history.replaceState(null, "", url);
  render(<App />);
  expect(screen.getByRole("tab", { selected: true }).textContent).toBe("Export");
  expect(screen.getByText(css)).toBeTruthy();
});
