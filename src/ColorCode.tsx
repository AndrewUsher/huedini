import { Card } from "@/components/glass/card";
import { Button } from "@/components/glass/button";
import { Input } from "@/components/glass/input";
import { formatColor, type Format } from "./color";
import { type Ref, useEffect, useRef, useState } from "react";

export function ColorCode({
  color: hex,
  format,
  buttonRef,
}: {
  color: string;
  format: Format;
  buttonRef?: Ref<HTMLButtonElement>;
}) {
  const color = formatColor(hex, format);
  const label = `Copy ${format} code`;
  const code = useRef<HTMLOutputElement>(null);
  const link = new URL(window.location.href);
  link.hash = hex;
  const manualLink = useRef<HTMLInputElement>(null);
  const attempt = useRef(0);
  const [feedback, setFeedback] = useState<{ target: "code" | "link"; failed: boolean } | null>(
    null,
  );

  useEffect(() => {
    if (!feedback) return;
    if (feedback.failed) {
      if (feedback.target === "link") manualLink.current?.select();
      return;
    }
    const timer = window.setTimeout(() => setFeedback(null), 2000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  async function copy(target: "code" | "link") {
    const id = ++attempt.current;
    try {
      await navigator.clipboard.writeText(target === "link" ? link.href : color);
      if (id === attempt.current) setFeedback({ target, failed: false });
    } catch {
      if (id !== attempt.current || !code.current) return;
      if (target === "code") window.getSelection()?.selectAllChildren(code.current);
      setFeedback({ target, failed: true });
    }
  }

  const copied = feedback?.target === "code" && !feedback.failed;
  return (
    <div>
      <Card className="mx-auto w-full max-w-[26rem] flex-row items-center gap-1 py-1 pr-1 pl-4">
        <output
          ref={code}
          className="flex-1 min-w-0 wrap-anywhere select-all text-[clamp(0.875rem,4.7vw,1.6rem)]"
        >
          {color}
        </output>
        <Button
          variant="ghost"
          type="button"
          ref={buttonRef}
          aria-keyshortcuts="C"
          aria-label={label}
          title={label}
          onClick={() => copy("code")}
          className="grid shrink-0 size-11 p-0 place-items-center rounded-xl hover:bg-white/15"
        >
          <svg
            aria-hidden="true"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {copied ? (
              <path d="m4 12 5 5L20 6" />
            ) : (
              <>
                <rect x="8" y="2" width="8" height="4" rx="1" />
                <path d="M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2" />
              </>
            )}
          </svg>
        </Button>
        <Button
          variant="ghost"
          type="button"
          onClick={() => copy("link")}
          className="h-11 w-22 shrink-0 cursor-pointer rounded-xl px-2 text-sm hover:bg-white/15"
        >
          {feedback?.target === "link" && !feedback.failed ? "Copied!" : "Copy link"}
        </Button>
      </Card>
      {feedback?.failed && feedback.target === "link" && (
        <Input
          ref={manualLink}
          aria-label="Color link"
          readOnly
          value={link.href}
          onFocus={(event) => event.currentTarget.select()}
          className="mx-auto mt-2 block w-full max-w-[26rem] glass p-2"
        />
      )}
      <div
        role="status"
        className={
          feedback?.failed
            ? "mx-auto mt-2 w-fit glass rounded-control px-3 py-2 text-white"
            : "sr-only"
        }
      >
        {feedback?.failed
          ? feedback.target === "link"
            ? "Copy failed. Copy the selected link manually."
            : "Copy failed. Copy the selected code manually."
          : copied
            ? `Copied ${color}`
            : feedback
              ? "Link copied"
              : ""}
      </div>
    </div>
  );
}
