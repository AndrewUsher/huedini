import { useState } from "react";
import { Button } from "@/components/glass/button";

export function CopyText({ label, text }: { label: string; text: string }) {
  const [result, setResult] = useState<{ text: string; success: boolean }>();
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult({ text, success: true });
    } catch {
      setResult({ text, success: false });
    }
  }
  return (
    <div className="my-2 grid gap-2">
      <Button variant="secondary" onClick={copy}>
        {label}
      </Button>
      {result?.text === text &&
        (result.success ? (
          <p role="status">Copied!</p>
        ) : (
          <textarea
            aria-label={label + " manually"}
            readOnly
            value={text}
            ref={(node) => {
              node?.select();
            }}
            className="w-full bg-white text-black"
          />
        ))}
    </div>
  );
}
