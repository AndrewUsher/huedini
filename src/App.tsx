import { HexCode } from "./HexCode";
import { reduceHunt, restoreHunt, saveHunt } from "./hunt";
import { RainbowHunt } from "./RainbowHunt";
import { useEffect, useState, useReducer, useRef } from "react";

function randomColor() {
  return (
    "#" +
    Math.floor(Math.random() * 0x1000000)
      .toString(16)
      .padStart(6, "0")
  );
}

function huntTextColor(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const value = parseInt(hex.slice(i, i + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "black" : "white";
}

const shortcutKey = "copyShortcutEnabled";

function loadShortcut() {
  try {
    return localStorage.getItem(shortcutKey) !== "false";
  } catch {
    return true;
  }
}

export function App() {
  const [shortcut, setShortcut] = useState(loadShortcut);
  const copyButton = useRef<HTMLButtonElement>(null);

  function toggleShortcut() {
    setShortcut(!shortcut);
    try {
      localStorage.setItem(shortcutKey, String(!shortcut));
    } catch {
      // Keep the setting for this page when storage is unavailable.
    }
  }

  const [color, setColor] = useState(randomColor);

  const [hunt, dispatch] = useReducer(reduceHunt, undefined, restoreHunt);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => saveHunt(hunt), [hunt]);

  function roll() {
    const color = randomColor();
    setColor(color);
    dispatch({ type: "roll", color });
  }

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (
        event.isComposing ||
        event.defaultPrevented ||
        event.altKey ||
        event.metaKey ||
        event.ctrlKey
      )
        return;

      if (shortcut && event.key.toLowerCase() === "c" && !event.shiftKey && !event.repeat) {
        const target = event.target;
        if (
          target instanceof Element &&
          (target.closest('input, textarea, select, [role="textbox"], [contenteditable]') ||
            (target instanceof HTMLElement && target.isContentEditable))
        )
          return;
        event.preventDefault();
        copyButton.current?.click();
        return;
      }

      if (
        event.key !== " " ||
        (event.target !== document.body && event.target !== document.documentElement)
      )
        return;
      event.preventDefault();
      if (!event.repeat) roll();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [shortcut]);

  return (
    <main
      data-playing={hunt.active}
      style={{ backgroundColor: color, color: hunt.active ? huntTextColor(color) : undefined }}
      className="group min-h-dvh compact:data-[playing=true]:pt-4 [&_button:focus-visible]:outline-3 [&_button:focus-visible]:outline-white [&_button:focus-visible]:shadow-[0_0_0_6px_#141528] px-4 pt-9 text-center text-[#eee] motion-safe:transition-colors motion-safe:duration-750"
    >
      <h1 className="mb-[2em] compact:group-data-[playing=true]:mb-4 narrow:group-data-[playing=true]:text-[1.65rem] text-4xl sm:text-[2.7rem]">
        Random Color Generator
      </h1>
      <button
        type="button"
        ref={button}
        onClick={roll}
        className="mb-3 h-[2em] w-full cursor-pointer rounded-md bg-black/30 group-data-[playing=true]:bg-[#141528cc] group-data-[playing=true]:text-white group-data-[playing=true]:hover:bg-[#141528] text-[1.6rem] hover:bg-black/80 motion-safe:transition-colors motion-safe:duration-600 sm:w-[30%]"
      >
        Click Me
      </button>
      <p className="mb-[3em] compact:group-data-[playing=true]:mb-4 text-2xl">
        {shortcut ? "Press Space to generate or C to copy" : "Press Space to generate"}
      </p>
      <HexCode key={color} color={color} buttonRef={copyButton} shortcut={shortcut} />
      <button
        type="button"
        aria-pressed={shortcut}
        onClick={toggleShortcut}
        className="mt-2 rounded-lg bg-[#141528] px-3 py-2 text-sm text-white cursor-pointer hover:bg-[#30324c]"
      >
        C shortcut <span aria-hidden="true">· {shortcut ? "On" : "Off"}</span>
      </button>
      <RainbowHunt
        hunt={hunt}
        dispatch={dispatch}
        focusRoll={() => button.current?.focus({ preventScroll: true })}
      />
    </main>
  );
}
