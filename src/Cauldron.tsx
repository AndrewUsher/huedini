import { useState } from "react";
import { mixColors, textColor } from "./color";

export function Cauldron({ color, onApply }: { color: string; onApply: (color: string) => void }) {
  const [first, setFirst] = useState<string>();
  const [percent, setPercent] = useState(50);
  const potion = first && mixColors(first, color, percent);
  const button = "min-h-11 w-full cursor-pointer rounded-lg bg-white/10 hover:bg-white/20";

  return (
    <details className="mx-auto mt-4 max-w-[26rem] rounded-xl bg-[#141528] px-3 text-left text-white">
      <summary className="cursor-pointer py-3">Witch’s cauldron</summary>
      <div className="grid gap-3 pb-3 text-center text-sm">
        <p>Save the current color, then roll or choose another to mix it in.</p>
        <button type="button" className={button} onClick={() => setFirst(color)}>
          {first ? "Replace first ingredient" : "Save first ingredient"}
        </button>
        {first && potion && (
          <>
            <div className="grid grid-cols-2 gap-2">
              {[first, color].map((hex, i) => (
                <p
                  key={i}
                  className="rounded-lg border border-white/30 py-3"
                  style={{ backgroundColor: hex, color: textColor(hex) }}
                >
                  {i === 0 ? "First" : "Current"} · {i === 0 ? 100 - percent : percent}%<br />
                  {hex}
                </p>
              ))}
            </div>
            <label className="flex items-center gap-3">
              Mix
              <input
                type="range"
                min="0"
                max="100"
                value={percent}
                aria-valuetext={percent + "% current color"}
                onChange={(event) => setPercent(event.target.valueAsNumber)}
                className="h-11 min-w-0 flex-1 cursor-pointer"
              />
            </label>
            <p
              className="mx-auto w-48 rounded-b-full rounded-t-lg border-4 border-white/30 py-6 font-bold"
              style={{ backgroundColor: potion, color: textColor(potion) }}
            >
              Potion {potion}
            </p>
            <button
              type="button"
              className={button}
              onClick={() => {
                onApply(potion);
                setFirst(undefined);
                setPercent(50);
              }}
            >
              Apply potion
            </button>
          </>
        )}
      </div>
    </details>
  );
}
