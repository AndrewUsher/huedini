import { useState } from "react";
import { contrastRatio } from "./color";

export function ContrastChecker({ background }: { background: string }) {
  const [foreground, setForeground] = useState("#000000");
  const ratio = contrastRatio(foreground, background);

  return (
    <details className="mx-auto mt-4 max-w-[26rem] rounded-xl bg-[#141528] px-3 text-left text-white">
      <summary className="cursor-pointer py-3">Check text contrast</summary>
      <label className="flex flex-wrap items-center gap-2">
        Text color
        <input
          type="color"
          className="ml-auto h-11 w-14 cursor-pointer outline-offset-2"
          value={foreground}
          onChange={(event) => setForeground(event.target.value)}
        />
      </label>
      <div
        className="my-3 rounded-lg p-4"
        style={{ backgroundColor: background, color: foreground }}
      >
        <p className="text-2xl">A splash of color</p>
        <p>The quick brown fox jumps over the lazy dog.</p>
      </div>
      <div role="status" aria-atomic="true" className="pb-3">
        <p className="mb-1 text-lg">Contrast ratio {Number(ratio.toFixed(2))}:1</p>
        <p>Normal text (AA) · {ratio >= 4.5 ? "Pass" : "Fail"}</p>
        <p>Large text (AA) · {ratio >= 3 ? "Pass" : "Fail"}</p>
      </div>
    </details>
  );
}
