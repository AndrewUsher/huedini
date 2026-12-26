import { type Ref, useEffect, useRef, useState } from "react";

export function HexCode({
  color,
  buttonRef,
  shortcut,
}: {
  color: string;
  buttonRef?: Ref<HTMLButtonElement>;
  shortcut?: boolean;
}) {
  const code = useRef<HTMLOutputElement>(null);
  const attempt = useRef(0);
  const [feedback, setFeedback] = useState<"failed" | number | null>(null);

  useEffect(() => {
    if (typeof feedback !== "number") return;
    const timer = window.setTimeout(() => setFeedback(null), 2000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  async function copy() {
    const id = ++attempt.current;
    try {
      await navigator.clipboard.writeText(color);
      if (id === attempt.current) setFeedback(id);
    } catch {
      if (id !== attempt.current || !code.current) return;
      window.getSelection()?.selectAllChildren(code.current);
      setFeedback("failed");
    }
  }

  const copied = typeof feedback === "number";
  return (
    <div>
      <div className="inline-flex items-center gap-2 rounded-xl bg-[#141528] pl-4 text-white">
        <output ref={code} className="select-all text-[1.6rem]">
          {color}
        </output>
        <button
          type="button"
          ref={buttonRef}
          aria-keyshortcuts={shortcut ? "C" : undefined}
          aria-label="Copy hex code"
          title="Copy hex code"
          onClick={copy}
          className="grid size-11 cursor-pointer place-items-center rounded-xl hover:bg-white/15"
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
        </button>
      </div>
      <div
        role="status"
        className={
          feedback === "failed"
            ? "mx-auto mt-2 w-fit rounded-lg bg-[#141528] px-3 py-2 text-white"
            : "sr-only"
        }
      >
        {feedback === "failed"
          ? "Copy failed. Copy the selected code manually."
          : copied
            ? `Copied ${color}`
            : ""}
      </div>
    </div>
  );
}
