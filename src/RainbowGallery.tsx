import { useState } from "react";
import type { Win } from "./gallery";
import { stripes } from "./hunt";
import { Rainbow } from "./Rainbow";

interface Props {
  wins: Win[];
  failed: boolean;
  onClear: () => void;
}

const button = "min-h-11 cursor-pointer rounded-full px-4 hover:bg-white/15";

export function RainbowGallery({ wins, failed, onClear }: Props) {
  const [pendingClear, setPendingClear] = useState<Win[]>();
  return (
    <details
      className="mx-auto mt-4 max-w-[27rem] rounded-xl bg-[#141528] px-4 text-left text-white"
      onToggle={(event) => {
        if (!event.currentTarget.open) setPendingClear(undefined);
      }}
    >
      <summary className="cursor-pointer py-3">Rainbow gallery ({wins.length})</summary>
      {failed && (
        <p role="alert">Couldn’t save gallery changes. They’ll last only for this session.</p>
      )}
      {wins.length === 0 ? (
        <p className="pb-4 text-sm">Finish a Rainbow Hunt to save your first rainbow.</p>
      ) : (
        <>
          {wins.map(({ completedAt, rolls, colors }, i) => {
            const date = new Date(completedAt);
            return (
              <details
                key={wins.length - i + "-" + completedAt}
                className="border-t border-white/25 text-sm"
              >
                <summary className="cursor-pointer py-3">
                  <time dateTime={date.toISOString()}>{date.toLocaleDateString()}</time> · {rolls}{" "}
                  rolls
                  <span className="mt-2 flex h-3 overflow-hidden rounded-full" aria-hidden="true">
                    {colors.map((hex) => (
                      <span key={hex} className="flex-1" style={{ backgroundColor: hex }} />
                    ))}
                  </span>
                </summary>
                <Rainbow colors={colors} />
                <ul className="grid grid-cols-2 gap-2 pb-4">
                  {colors.map((hex, index) => (
                    <li key={hex}>
                      {stripes[index].name} <code>{hex}</code>
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
          <div className="border-t border-white/25 py-2 text-center text-sm">
            {pendingClear === wins ? (
              <>
                <p>Clear all saved rainbows from this device?</p>
                <button type="button" className={button} onClick={() => setPendingClear(undefined)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className={button}
                  onClick={() => {
                    setPendingClear(undefined);
                    onClear();
                  }}
                >
                  Confirm clear
                </button>
              </>
            ) : (
              <button type="button" className={button} onClick={() => setPendingClear(wins)}>
                Clear gallery
              </button>
            )}
          </div>
        </>
      )}
    </details>
  );
}
