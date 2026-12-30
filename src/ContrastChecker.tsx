import { Card } from "@/components/glass/card";
import { Input } from "@/components/glass/input";
import { useState } from "react";
import { Button } from "@/components/glass/button";
import { textColor, contrastRatio } from "./color";

export function grade(ratio: number, threshold: number) {
  return ratio >= threshold ? "Pass" : "Fail";
}
export function ContrastChecker({ background }: { background: string }) {
  const [foreground, setForeground] = useState("#000000");
  const ratio = contrastRatio(foreground, background);

  const suggestion = textColor(background) === "black" ? "#000000" : "#ffffff";
  return (
    <Card className="mt-4 block px-4 py-1 text-left">
      <h2 className="py-3 font-medium">Check text contrast</h2>
      <label className="flex flex-wrap items-center gap-2">
        Text color
        <Input
          type="color"
          className="ml-auto h-11 w-14 cursor-pointer p-1"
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
        <table className="w-full text-right" aria-label="Contrast results">
          <thead>
            <tr>
              <th className="text-left">Text size</th>
              <th>AA</th>
              <th>AAA</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row" className="text-left font-normal">
                Normal
              </th>
              <td>{grade(ratio, 4.5)}</td>
              <td>{grade(ratio, 7)}</td>
            </tr>
            <tr>
              <th scope="row" className="text-left font-normal">
                Large
              </th>
              <td>{grade(ratio, 3)}</td>
              <td>{grade(ratio, 4.5)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      {ratio < 4.5 && (
        <Button variant="secondary" className="mb-3" onClick={() => setForeground(suggestion)}>
          Use {suggestion} · {contrastRatio(suggestion, background).toFixed(2)}:1
        </Button>
      )}
    </Card>
  );
}
