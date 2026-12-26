import { useState } from "react";
import { colorMetrics, hslToHex, textColor } from "./color";

const harmonies = {
  Complementary: [0, 180],
  Analogous: [0, -30, 30],
  Triadic: [0, -120, 120],
};

export function ColorPalette({ color }: { color: string }) {
  const [harmony, setHarmony] = useState<keyof typeof harmonies>("Complementary");
  const { hue, delta, sum } = colorMetrics(color);
  const saturation = delta ? delta / Math.min(sum, 510 - sum) : 0;

  return (
    <details className="mx-auto mt-4 max-w-[26rem] rounded-xl bg-[#141528] px-3 text-left text-white">
      <summary className="cursor-pointer py-3">Color harmonies</summary>
      <label className="flex flex-wrap items-center gap-2">
        Palette
        <select
          className="ml-auto h-11 cursor-pointer rounded-md bg-white px-2 text-[#141528] outline-offset-2"
          value={harmony}
          onChange={(event) => setHarmony(event.target.value as keyof typeof harmonies)}
        >
          {Object.keys(harmonies).map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
      <ul
        aria-label={harmony + " palette"}
        aria-live="polite"
        aria-atomic="true"
        className="my-3 flex overflow-hidden rounded-lg border border-white/40 text-center text-sm narrow:text-xs"
      >
        {harmonies[harmony].map((shift) => {
          const hex = shift === 0 ? color : hslToHex(hue + shift, saturation, sum / 510);
          const label = shift === 0 ? "Original" : `${shift > 0 ? "+" : ""}${shift}°`;
          return (
            <li
              key={shift}
              className="flex-1 whitespace-pre-line py-6 leading-6"
              style={{ backgroundColor: hex, color: textColor(hex) }}
            >
              {`${label}\n${hex}`}
            </li>
          );
        })}
      </ul>
      {delta === 0 && (
        <p className="pb-3 text-sm">
          Gray has no saturation, so shifting its hue leaves every swatch identical.
        </p>
      )}
    </details>
  );
}
