import { gradientLink } from "./gradientLink";
import { CopyText } from "./CopyText";
import { Card } from "@/components/glass/card";
import { Input } from "@/components/glass/input";
import { Slider } from "@/components/glass/slider";
import { useState } from "react";
import { DownloadButtons } from "./WallpaperDownload";
import { textColor } from "./color";

export function GradientPreview({
  color,
  initial,
}: {
  color: string;
  initial?: { end: string; angle: number };
}) {
  const [second, setSecond] = useState(initial?.end);
  const [angle, setAngle] = useState(initial?.angle ?? 135);
  const end = second ?? (textColor(color) === "black" ? "#000000" : "#ffffff");
  const gradient = `linear-gradient(${angle}deg, ${color}, ${end})`;

  return (
    <Card className="mt-4 block px-4 py-1 text-left">
      <h2 className="py-3 font-medium">Preview gradient</h2>
      <div
        role="img"
        aria-label={`Gradient from ${color} to ${end} at ${angle} degrees`}
        className="h-32 rounded-lg"
        style={{ backgroundImage: gradient }}
      />
      <label className="mt-3 flex flex-wrap items-center gap-2">
        Second color
        <Input
          type="color"
          className="ml-auto h-11 w-14 cursor-pointer p-1"
          value={end}
          onChange={(event) => setSecond(event.target.value)}
        />
      </label>
      <div className="flex items-center gap-3">
        Angle
        <Slider
          aria-label="Angle"
          max={360}
          value={[angle]}
          aria-valuetext={`${angle} degrees`}
          onValueChange={([value]) => setAngle(value)}
          className="h-11 min-w-0 flex-1 cursor-pointer"
        />
        <span aria-hidden="true" className="w-12 text-right tabular-nums">
          {angle}°
        </span>
      </div>
      <code className="block select-all wrap-anywhere pb-3 text-sm">
        background-image: {gradient};
      </code>
      <CopyText label="Copy gradient link" text={gradientLink(color, end, angle)} />
      <div className="grid gap-2 border-t border-white/25 py-3">
        <p className="text-sm">Download gradient PNG</p>
        <DownloadButtons color={color} gradient={{ end, angle }} />
      </div>
    </Card>
  );
}
