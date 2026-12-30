import { Card } from "@/components/glass/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/glass/select";
import { useState } from "react";
import { colorMetrics, hslToHex, textColor } from "./color";

const harmonies = {
  Complementary: [0, 180],
  Analogous: [0, -30, 30],
  "Split-complementary": [0, 150, 210],
  Square: [0, 90, 180, 270],
  Triadic: [0, -120, 120],
};

export function ColorPalette({
  color,
  onSelect,
}: {
  color: string;
  onSelect: (hex: string) => void;
}) {
  const [harmony, setHarmony] = useState<keyof typeof harmonies>("Complementary");
  const { hue, delta, sum } = colorMetrics(color);
  const saturation = delta ? delta / Math.min(sum, 510 - sum) : 0;

  return (
    <Card className="mt-4 block px-4 py-1 text-left">
      <h2 className="py-3 font-medium">Color harmonies</h2>
      <div className="flex flex-wrap items-center gap-2">
        Palette
        <Select
          value={harmony}
          onValueChange={(value) => setHarmony(value as keyof typeof harmonies)}
        >
          <SelectTrigger
            aria-label="Palette"
            className="ml-auto cursor-pointer data-[size=default]:h-11"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.keys(harmonies).map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <ul
        aria-label={harmony + " palette"}
        aria-live="polite"
        aria-atomic="true"
        className="my-3 flex flex-wrap overflow-hidden rounded-lg border border-white/40 text-center text-sm narrow:text-xs"
      >
        {harmonies[harmony].map((shift) => {
          const hex = shift === 0 ? color : hslToHex(hue + shift, saturation, sum / 510);
          const label = shift === 0 ? "Original" : `${shift > 0 ? "+" : ""}${shift}°`;
          return (
            <li
              key={shift}
              className={`min-w-18 flex-1 whitespace-pre-line leading-6 ${harmony === "Square" ? "narrow:basis-1/2" : ""}`}
              style={{ backgroundColor: hex, color: textColor(hex) }}
            >
              <button
                className="w-full py-6 enabled:cursor-pointer focus-visible:-outline-offset-4"
                aria-label={label + " " + hex}
                disabled={hex === color}
                onClick={() => onSelect(hex)}
              >{`${label}\n${hex}`}</button>
            </li>
          );
        })}
      </ul>
      {delta === 0 && (
        <p className="pb-3 text-sm">
          Gray has no saturation, so shifting its hue leaves every swatch identical.
        </p>
      )}
    </Card>
  );
}
