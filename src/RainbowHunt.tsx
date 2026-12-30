import { Card } from "@/components/glass/card";
import { Button } from "@/components/glass/button";
import { Rainbow } from "./Rainbow";
import { RainbowCopy } from "./RainbowCopy";
import { RainbowDownload } from "./RainbowDownload";
import { useState, useRef, type Dispatch } from "react";
import {
  inspectRoll,
  minSaturation,
  minLightness,
  maxLightness,
  stripes,
  type Hunt,
  type Action,
} from "./hunt";

const panel = "mx-auto my-5";
const button = "min-h-[44px] cursor-pointer rounded-[2rem] py-[0.55rem] text-[0.875rem]";
const action = button + " px-[0.85rem] narrow:px-[0.55rem]";
const secondary = action + " hover:bg-[#ffffff20] aria-expanded:bg-[#ffffff20]";

function RollDetails({ hex }: { hex: string }) {
  const { hue, saturation, lightness, muted, tooDark, tooLight } = inspectRoll(hex);
  return (
    <div className="mb-3 rounded-xl bg-white/10 p-3 text-white">
      <h3>Last roll · {hex}</h3>
      <div>Hue: {saturation === 0 ? "undefined (grayscale)" : hue.toFixed(2) + "°"}</div>
      <div>
        Saturation: {saturation.toFixed(2)}%{muted && ` — below ${minSaturation}% minimum`}
      </div>
      <div>
        Lightness: {lightness.toFixed(2)}%{tooDark && ` — below ${minLightness}% minimum`}
        {tooLight && ` — above ${maxLightness}% maximum`}
      </div>
    </div>
  );
}

function ColorGuide({ colors, lastRoll }: Pick<Hunt, "colors" | "lastRoll">) {
  return (
    <div className="px-1 py-3 text-left text-[0.875rem] text-[#d2d5e8] [&_p]:mb-[0.65rem]">
      {lastRoll && <RollDetails hex={lastRoll} />}
      <p>
        Collect each hue once. Colors below {minSaturation}% saturation are too muted. Lightness
        must be between
        {minLightness}% and {maxLightness}%.
      </p>
      <p>Each range includes its start and excludes its end.</p>
      <ul>
        {stripes.map(({ name, start, sample }, i) => (
          <li
            className="grid grid-cols-[1rem_1fr_1.2fr_auto] items-center gap-[0.4rem] py-[0.4rem] narrow:text-[0.8rem]"
            key={name}
          >
            <span
              className="h-4 rounded-full border border-[#fff8]"
              style={{ backgroundColor: colors[i] ?? sample }}
            />
            {name}{" "}
            <small>
              {start}°–{stripes[(i + 1) % 7].start}°
            </small>
            <code className="text-[0.8rem] text-white">{colors[i] ?? "Missing"}</code>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RainbowHunt({
  hunt,
  dailyDate,
  dispatch,
  focusRoll,
}: {
  hunt: Hunt;
  dailyDate: string | null;
  dispatch: Dispatch<Action>;
  focusRoll: () => void;
}) {
  const [guide, setGuide] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const entry = useRef<HTMLButtonElement>(null);
  const restart = useRef<HTMLButtonElement>(null);
  const missing = stripes.filter((_, i) => hunt.colors[i] === null);
  const complete = missing.length === 0;
  function start(type: "open" | "restart") {
    dispatch({ type });
    setConfirm(false);
    focusRoll();
  }
  if (!hunt.active)
    return (
      <Button
        variant="glass"
        className={panel + " " + button + " flex items-center gap-[0.65rem] px-[1.2rem]"}
        ref={entry}
        onClick={() => start("open")}
      >
        <svg aria-hidden="true" width="26" height="16" viewBox="0 0 26 16">
          {stripes
            .filter((_, i) => i % 2 === 0)
            .map(({ sample, name }, i) => (
              <path
                key={name}
                d={`M${1 + i * 3} 14 a${12 - i * 3} ${12 - i * 3} 0 0 1 ${24 - i * 6} 0`}
                stroke={sample}
                strokeWidth="2.4"
                fill="none"
              />
            ))}
        </svg>
        {hunt.rolls ? "Resume" : "Start"} Rainbow Hunt
      </Button>
    );

  return (
    <Card
      className={
        panel +
        " block relative max-w-[27rem] rounded-3xl px-[clamp(0.6rem,3vw,1.5rem)] pt-5 pb-[0.8rem] tabular-nums"
      }
      aria-label="Rainbow Hunt"
    >
      {complete && hunt.latest !== undefined && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden overflow-hidden rounded-[inherit] motion-safe:block"
        >
          {Array.from({ length: 35 }, (_, i) => (
            <i
              className="absolute h-3 w-[7px] motion-safe:animate-[fall_1.4s_ease-in_both]"
              key={i}
              style={{
                left: ((i * 37) % 100) + "%",
                background: stripes[i % 7].sample,
                animationDelay: ((i * 137) % 600) + "ms",
              }}
            />
          ))}
        </div>
      )}
      <h2 className="text-[1.45rem]">{complete ? "Rainbow Complete!" : "Rainbow Hunt"}</h2>
      {dailyDate && <p>Daily Rainbow Hunt · {dailyDate} UTC</p>}
      <Rainbow {...hunt} />
      <div role="status" aria-atomic="true">
        <p className="text-[0.875rem] text-[#d2d5e8]">
          {complete ? (
            "You collected all 7 colors in "
          ) : (
            <span className="sr-only">{hunt.colors.filter(Boolean).length} of 7 collected. </span>
          )}
          {hunt.rolls} {hunt.rolls === 1 ? "roll" : "rolls"}
          {complete ? "!" : ""}
          {!dailyDate && hunt.best !== null && <> · Best {hunt.best}</>}
        </p>
        <p className="mt-[0.4rem]">
          {!dailyDate && hunt.record
            ? "New personal best!"
            : (hunt.feedback ??
              (complete
                ? "Rainbow complete!"
                : hunt.rolls
                  ? "Roll to keep hunting."
                  : "Roll to find a new stripe."))}
        </p>
      </div>
      {!complete && (
        <p className="mt-2 text-sm text-[#d2d5e8]">
          Still needed: {missing.map(({ name }) => name).join(", ")}
        </p>
      )}
      {complete && (
        <>
          <RainbowCopy colors={hunt.colors.filter((color) => color !== null)} />
          <RainbowDownload
            colors={hunt.colors.filter((color) => color !== null)}
            rolls={hunt.rolls}
          />
        </>
      )}
      <div className="mt-4 flex flex-wrap items-center justify-center border-t border-[#ffffff30] pt-[0.65rem]">
        {confirm && !complete ? (
          <>
            <p className="mb-2 w-full">Clear your stripes and start over?</p>
            <Button
              variant="ghost"
              className={secondary}
              autoFocus
              onClick={() => {
                setConfirm(false);
                requestAnimationFrame(() => restart.current?.focus());
              }}
            >
              Cancel
            </Button>
            <Button variant="ghost" className={secondary} onClick={() => start("restart")}>
              Restart hunt
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="ghost"
              className={secondary}
              aria-expanded={guide}
              onClick={() => setGuide(!guide)}
            >
              Color guide
            </Button>
            {dailyDate ? null : complete ? (
              <Button
                variant="ghost"
                className={action + " bg-fill-strong"}
                onClick={() => start("restart")}
              >
                Hunt Again
              </Button>
            ) : (
              <Button
                variant="ghost"
                className={secondary}
                ref={restart}
                onClick={() => setConfirm(true)}
              >
                Restart
              </Button>
            )}
            <Button
              variant="ghost"
              className={secondary}
              onClick={() => {
                dispatch({ type: "exit" });
                setGuide(false);
                setConfirm(false);
                requestAnimationFrame(() => entry.current?.focus());
              }}
            >
              Exit
            </Button>
          </>
        )}
      </div>
      {guide && <ColorGuide colors={hunt.colors} lastRoll={hunt.lastRoll} />}
    </Card>
  );
}
