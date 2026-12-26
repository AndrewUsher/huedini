import { useEffect, useState } from "react";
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

function App() {
  const [color, setColor] = useState(randomColor);

  useEffect(() => {
    function handleKeyUp(event: KeyboardEvent) {
      // A focused button already handles Space through its native click.
      if (event.key === " " && !(event.target instanceof HTMLButtonElement)) {
        setColor(randomColor());
      }
    }

    window.addEventListener("keyup", handleKeyUp);
    return () => window.removeEventListener("keyup", handleKeyUp);
  }, []);

  return (
    <main
      style={{ backgroundColor: color }}
      className="min-h-dvh px-4 pt-9 text-center text-[#eee] motion-safe:transition-colors motion-safe:duration-750"
    >
      <h1 className="mb-[2em] text-4xl sm:text-[2.7rem]">Random Color Generator</h1>
      <button
        type="button"
        onClick={() => setColor(randomColor())}
        className="mb-3 h-[2em] w-full cursor-pointer rounded-md bg-black/30 text-[1.6rem] hover:bg-black/80 motion-safe:transition-colors motion-safe:duration-600 sm:w-[30%]"
      >
        Click Me
      </button>
      <p className="mb-[3em] text-2xl">...Or just press space</p>
      <output className="text-[1.6rem]">{color}</output>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
