import { useState } from "react";
import { parseHex } from "./color";

export function CustomColor({ onApply }: { onApply: (color: string) => void }) {
  const [draft, setDraft] = useState("");
  const [invalid, setInvalid] = useState(false);

  return (
    <form
      className="mx-auto mt-4 max-w-[26rem] rounded-xl bg-[#141528] p-3 text-left text-white"
      onSubmit={(event) => {
        event.preventDefault();
        const color = parseHex(draft);
        if (!color) {
          setInvalid(true);
          return;
        }
        setDraft("");
        onApply(color);
      }}
    >
      <label htmlFor="custom-hex" className="block mb-2 font-medium">
        Custom hex color
      </label>
      <div className="flex gap-2">
        <input
          id="custom-hex"
          className="min-w-0 flex-1 rounded-lg border border-white/60 px-3 outline-offset-2"
          placeholder="#336699"
          autoComplete="off"
          spellCheck={false}
          value={draft}
          aria-invalid={invalid}
          aria-describedby={invalid ? "hex-error" : undefined}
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
        <p id="hex-error" role="alert" className="mt-2 text-sm">
          Enter 3 or 6 hex digits (0–9, A–F), with or without #. Try #369 or 336699.
        </p>
      )}
    </form>
  );
}
