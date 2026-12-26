import { formats, type Format } from "./color";

export function FormatSelector({
  format,
  onChange,
}: {
  format: Format;
  onChange: (format: Format) => void;
}) {
  return (
    <fieldset className="mx-auto mt-2 flex w-fit rounded-xl bg-[#141528] p-1 text-white">
      <legend className="sr-only">Color format</legend>
      {formats.map((option) => (
        <label key={option} className="cursor-pointer">
          <input
            type="radio"
            className="peer sr-only"
            name="format"
            value={option}
            checked={format === option}
            onChange={() => onChange(option)}
          />
          <span className="grid h-11 w-20 place-items-center rounded-lg hover:bg-white/15 peer-checked:bg-white peer-checked:text-[#141528] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white">
            {option.toUpperCase()}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
