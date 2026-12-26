import { useState, useRef, type Dispatch } from "react";
import { stripes, type Hunt, type Action } from "./hunt";

function Rainbow({ colors, latest }: Hunt) {
  return (
    <div className="rainbow" aria-hidden="true">
      <svg viewBox="0 0 320 164">
        {colors.map((color, i) => {
          const radius = 153 - i * 14;
          return (
            <path
              key={i}
              d={`M${160 - radius} 160 a${radius} ${radius} 0 0 1 ${2 * radius} 0`}
              fill="none"
              stroke={color ?? "#ffffff55"}
              strokeWidth={color ? 12 : 3}
              pathLength="1"
              strokeDasharray={color ? "1" : ".017 .012"}
              className={latest === i ? "draw" : undefined}
            />
          );
        })}
      </svg>
      <span>{colors.filter(Boolean).length} / 7</span>
    </div>
  );
}

function ColorGuide({ colors }: Pick<Hunt, "colors">) {
  return (
    <div className="guide">
      <p>
        Collect each hue once. Colors below 30% saturation are too muted. Lightness must be between
        15% and 85%.
      </p>
      <p>Each range includes its start and excludes its end.</p>
      <ul>
        {stripes.map(({ name, start, sample }, i) => (
          <li key={name}>
            <span style={{ backgroundColor: colors[i] ?? sample }} />
            {name}{" "}
            <small>
              {start}°–{stripes[(i + 1) % 7].start}°
            </small>
            <code>{colors[i] ?? "Missing"}</code>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RainbowHunt({
  hunt,
  dispatch,
  focusRoll,
}: {
  hunt: Hunt;
  dispatch: Dispatch<Action>;
  focusRoll: () => void;
}) {
  const [guide, setGuide] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const entry = useRef<HTMLButtonElement>(null);
  const restart = useRef<HTMLButtonElement>(null);
  const complete = hunt.colors.every(Boolean);
  function start(type: "open" | "restart") {
    dispatch({ type });
    setConfirm(false);
    focusRoll();
  }
  if (!hunt.active)
    return (
      <button className="hunt-entry" ref={entry} onClick={() => start("open")}>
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
      </button>
    );

  return (
    <section className="hunt" aria-label="Rainbow Hunt">
      {complete && hunt.latest !== undefined && (
        <div aria-hidden="true" className="confetti">
          {Array.from({ length: 35 }, (_, i) => (
            <i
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
      <h2>{complete ? "Rainbow Complete!" : "Rainbow Hunt"}</h2>
      <Rainbow {...hunt} />
      <div role="status" aria-atomic="true">
        <p>
          {complete ? (
            "You collected all 7 colors in "
          ) : (
            <span className="sr-only">{hunt.colors.filter(Boolean).length} of 7 collected. </span>
          )}
          {hunt.rolls} {hunt.rolls === 1 ? "roll" : "rolls"}
          {complete ? "!" : ""}
          {hunt.best !== null && <> · Best {hunt.best}</>}
        </p>
        <p>
          {hunt.record
            ? "New personal best!"
            : (hunt.feedback ??
              (complete
                ? "Rainbow complete!"
                : hunt.rolls
                  ? "Roll to keep hunting."
                  : "Roll to find a new stripe."))}
        </p>
      </div>
      <div className="actions">
        {confirm && !complete ? (
          <>
            <p>Clear your stripes and start over?</p>
            <button
              autoFocus
              onClick={() => {
                setConfirm(false);
                requestAnimationFrame(() => restart.current?.focus());
              }}
            >
              Cancel
            </button>
            <button onClick={() => start("restart")}>Restart hunt</button>
          </>
        ) : (
          <>
            <button aria-expanded={guide} onClick={() => setGuide(!guide)}>
              Color guide
            </button>
            {complete ? (
              <button className="again" onClick={() => start("restart")}>
                Hunt Again
              </button>
            ) : (
              <button ref={restart} onClick={() => setConfirm(true)}>
                Restart
              </button>
            )}
            <button
              onClick={() => {
                dispatch({ type: "exit" });
                setGuide(false);
                setConfirm(false);
                requestAnimationFrame(() => entry.current?.focus());
              }}
            >
              Exit
            </button>
          </>
        )}
      </div>
      {guide && <ColorGuide colors={hunt.colors} />}
    </section>
  );
}
