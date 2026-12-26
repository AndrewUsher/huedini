import { useState } from "react";
import { parseColor } from "./color";

export function CustomColor({ onApply }: { onApply: (color: string) => void }) {
  const [draft, setDraft] = useState("");
  const [invalid, setInvalid] = useState(false);

  return (
    <form
      className="mx-auto mt-4 max-w-[26rem] rounded-xl bg-[#141528] p-3 text-left text-white"
      onSubmit={(event) => {
        event.preventDefault();
        const color = parseColor(draft);
        if (!color) {
          setInvalid(true);
          return;
        }
        setDraft("");
        onApply(color);
      }}
    >
      <label htmlFor="custom-color" className="block mb-2 font-medium">
        Custom color (HEX, RGB, HSL)
      </label>
      <div className="flex gap-2">
        <input
          id="custom-color"
          className="min-w-0 flex-1 rounded-lg border border-white/60 px-3 outline-offset-2"
          placeholder="#336699"
          autoComplete="off"
          spellCheck={false}
          value={draft}
          aria-invalid={invalid}
          aria-describedby={invalid ? "color-error" : undefined}
          onChange={(event) => {
            setDraft(event.target.value);
            setInvalid(false);
          }}
        />
        <button
          type="submit"
          className="h-11 cursor-pointer rounded-lg bg-white px-4 text-[#141528] hover:bg-white/90"
        >
          Apply
        </button>
      </div>
      {invalid && (
        <p id="color-error" role="alert" className="mt-2 text-sm">
          Enter 3 or 6 hex digits with or without #, or try rgb(51 102 153) or hsl(210 50% 40%).
        </p>
      )}
    </form>
  );
}
