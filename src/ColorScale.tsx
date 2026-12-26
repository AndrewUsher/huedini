import { colorScale, textColor } from "./color";

export function ColorScale({
  color,
  onSelect,
}: {
  color: string;
  onSelect: (hex: string) => void;
}) {
  return (
    <details className="mx-auto mt-4 max-w-[26rem] rounded-xl bg-[#141528] px-3 text-left text-white">
      <summary className="cursor-pointer py-3">Tints and shades</summary>
      <div role="group" aria-label="Color scale" className="grid pb-3">
        {colorScale(color).map(({ step, hex }) => {
          const label = step === 0 ? "Base" : `${Math.abs(step)}% ${step > 0 ? "white" : "black"}`;
          return (
            <button
              key={step}
              type="button"
              disabled={hex === color}
              onClick={() => onSelect(hex)}
              className="relative min-h-11 whitespace-pre font-mono text-sm first:rounded-t-lg last:rounded-b-lg enabled:cursor-pointer enabled:hover:underline focus-visible:z-10 disabled:opacity-100"
              style={{ backgroundColor: hex, color: textColor(hex) }}
            >
              {`${label.padEnd(12)}${hex}`}
            </button>
          );
        })}
      </div>
    </details>
  );
}
