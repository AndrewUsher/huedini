import { useEffect, useState } from "react";
import { Button } from "@/components/glass/button";

type CopyProps = { label: string; text: string };
export function CopyText(props: CopyProps) {
  return <CopyAction key={props.text} {...props} />;
}

function selectText(node: HTMLTextAreaElement | null) {
  node?.select();
}

function CopyAction({ label, text }: CopyProps) {
  const [result, setResult] = useState<"copied" | "manual">();
  useEffect(() => {
    if (result !== "copied") return;
    const timer = window.setTimeout(() => setResult(undefined), 2000);
    return () => window.clearTimeout(timer);
  }, [result]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult("copied");
    } catch {
      setResult("manual");
    }
  }
  return (
    <div className="my-2 grid gap-2">
      <Button variant="secondary" onClick={copy}>
        {label}
      </Button>
      {result &&
        (result === "copied" ? (
          <p role="status">Copied!</p>
        ) : (
          <textarea
            aria-label={label + " manually"}
            readOnly
            value={text}
            ref={selectText}
            className="w-full bg-white text-black"
          />
        ))}
    </div>
  );
}
