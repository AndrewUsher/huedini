import { useState } from "react";
import { DownloadButtons } from "./WallpaperDownload";
import { textColor } from "./color";

export function GradientPreview({ color }: { color: string }) {
  const [second, setSecond] = useState<string>();
  const [angle, setAngle] = useState(135);
  const end = second ?? (textColor(color) === "black" ? "#000000" : "#ffffff");
  const gradient = `linear-gradient(${angle}deg, ${color}, ${end})`;

  return (
    <details className="mx-auto mt-4 max-w-[26rem] rounded-xl bg-[#141528] px-3 text-left text-white">
      <summary className="cursor-pointer py-3">Preview gradient</summary>
      <div
        role="img"
        aria-label={`Gradient from ${color} to ${end} at ${angle} degrees`}
        className="h-32 rounded-lg"
        style={{ backgroundImage: gradient }}
      />
      <label className="mt-3 flex flex-wrap items-center gap-2">
        Second color
        <input
          type="color"
          className="ml-auto h-11 w-14 cursor-pointer outline-offset-2"
          value={end}
          onChange={(event) => setSecond(event.target.value)}
        />
      </label>
      <label className="flex items-center gap-3">
        Angle
        <input
          type="range"
          min="0"
          max="360"
          value={angle}
          aria-valuetext={`${angle} degrees`}
          onChange={(event) => setAngle(event.target.valueAsNumber)}
          className="h-11 min-w-0 flex-1 cursor-pointer"
        />
        <span aria-hidden="true" className="w-12 text-right tabular-nums">
          {angle}°
        </span>
      </label>
      <code className="block select-all wrap-anywhere pb-3 text-sm">
        background-image: {gradient};
      </code>
      <div className="grid gap-2 border-t border-white/25 py-3">
        <p className="text-sm">Download gradient PNG</p>
        <DownloadButtons color={color} gradient={{ end, angle }} />
      </div>
    </details>
  );
}
