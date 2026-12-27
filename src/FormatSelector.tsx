import { SegmentedControl, SegmentedControlItem } from "@/components/glass/segmented-control";
import { formats, type Format } from "./color";

export function FormatSelector({
  format,
  onChange,
}: {
  format: Format;
  onChange: (format: Format) => void;
}) {
  return (
    <SegmentedControl
      aria-label="Color format"
      role="radiogroup"
      className="glass mx-auto mt-2 data-[size=default]:h-12 w-62 bg-[#141528]/85"
      value={format}
      onValueChange={(value) => onChange(value as Format)}
    >
      {formats.map((option) => (
        <SegmentedControlItem
          key={option}
          value={option}
          className="cursor-pointer"
          onKeyDown={(event) => {
            const index = formats.indexOf(option);
            const next =
              event.key === "ArrowRight"
                ? index + 1
                : event.key === "ArrowLeft"
                  ? index - 1
                  : undefined;
            if (next === undefined) return;
            event.preventDefault();
            const value = formats[(next + formats.length) % formats.length];
            onChange(value);
            event.currentTarget.parentElement
              ?.querySelector<HTMLButtonElement>(`[data-value="${value}"]`)
              ?.focus();
          }}
        >
          {option.toUpperCase()}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}
