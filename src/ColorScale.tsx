import { CopyText } from "./CopyText";
import { Card } from "@/components/glass/card";
import { Button } from "@/components/glass/button";
import { colorScale, textColor } from "./color";

export function ColorScale({
  color,
  onSelect,
}: {
  color: string;
  onSelect: (hex: string) => void;
}) {
  const scale = colorScale(color);
  const css = [":root {", ...scale.map(({ hex }, i) => `  --color-${i + 1}: ${hex};`), "}"].join(
    "\n",
  );
  return (
    <Card className="mt-4 block px-4 py-1 text-left">
      <h2 className="py-3 font-medium">Tints and shades</h2>
      <div role="group" aria-label="Color scale" className="grid pb-3">
        {scale.map(({ step, hex }) => {
          const label = step === 0 ? "Base" : `${Math.abs(step)}% ${step > 0 ? "white" : "black"}`;
          return (
            <Button
              variant="ghost"
              key={step}
              type="button"
              disabled={hex === color}
              onClick={() => onSelect(hex)}
              className="relative rounded-none min-h-11 whitespace-pre font-mono text-sm first:rounded-t-lg last:rounded-b-lg enabled:cursor-pointer enabled:hover:underline focus-visible:z-10 disabled:opacity-100"
              style={{ backgroundColor: hex, color: textColor(hex) }}
            >
              {`${label.padEnd(12)}${hex}`}
            </Button>
          );
        })}
      </div>
      <CopyText label="Copy scale CSS" text={css} />
    </Card>
  );
}
