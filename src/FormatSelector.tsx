import { formats, type Format } from "./color";

export function FormatSelector({
  format,
  onChange,
}: {
  format: Format;
  onChange: (format: Format) => void;
}) {
  return (
    <fieldset className="relative isolate mx-auto mt-2 flex w-fit rounded-xl bg-[#141528] p-1 text-white">
      <legend className="sr-only">Color format</legend>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1 left-1 h-11 w-20 rounded-lg bg-white motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out"
        style={{ transform: `translateX(${formats.indexOf(format) * 100}%)` }}
      />
      {formats.map((option) => (
        <label key={option} className="relative cursor-pointer">
          <input
            type="radio"
            className="peer sr-only"
            name="format"
            value={option}
            checked={format === option}
            onChange={() => onChange(option)}
          />
          <span className="grid h-11 w-20 place-items-center rounded-lg hover:bg-white/15 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white">
            <span className="mix-blend-difference">{option.toUpperCase()}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
