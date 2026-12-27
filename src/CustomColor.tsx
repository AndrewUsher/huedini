import { Card } from "@/components/glass/card";
import { Button } from "@/components/glass/button";
import { Input } from "@/components/glass/input";
import { useState } from "react";
import { parseColor } from "./color";

export function CustomColor({ onApply }: { onApply: (color: string) => void }) {
  const [draft, setDraft] = useState("");
  const [invalid, setInvalid] = useState(false);

  return (
    <Card className="mt-4 p-4 text-left">
      <form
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
          <Input
            id="custom-color"
            className="h-11 flex-1 placeholder:text-white/75"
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
          <Button variant="secondary" type="submit" className="h-11 cursor-pointer px-4">
            Apply
          </Button>
        </div>
        {invalid && (
          <p id="color-error" role="alert" className="mt-2 text-sm">
            Enter 3 or 6 hex digits with or without #, or try rgb(51 102 153) or hsl(210 50% 40%).
          </p>
        )}
      </form>
    </Card>
  );
}
