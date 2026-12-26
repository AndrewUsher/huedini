import { reduceHunt, restoreHunt, saveHunt } from "./hunt";
import { RainbowHunt } from "./RainbowHunt";
import { useEffect, useState, useReducer, useRef } from "react";
import { createRoot } from "react-dom/client";
import "./main.css";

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

function App() {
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
    function handleSpace(event: KeyboardEvent) {
      if (
        event.key !== " " ||
        event.defaultPrevented ||
        event.altKey ||
        event.metaKey ||
        event.ctrlKey ||
        (event.target !== document.body && event.target !== document.documentElement)
      )
        return;
      event.preventDefault();
      if (!event.repeat) roll();
    }
    window.addEventListener("keydown", handleSpace);
    return () => window.removeEventListener("keydown", handleSpace);
  }, []);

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
        ...Or just press space
      </p>
      <output className="text-[1.6rem]">{color}</output>
      <RainbowHunt
        hunt={hunt}
        dispatch={dispatch}
        focusRoll={() => button.current?.focus({ preventScroll: true })}
      />
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
