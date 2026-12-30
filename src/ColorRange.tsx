import { useState } from "react";
import { Card } from "@/components/glass/card";
import { Button } from "@/components/glass/button";
import { Input } from "@/components/glass/input";
import { hslToHex } from "./color";

export const unrestricted = {
  hueFrom: "0",
  hueTo: "359",
  saturationFrom: "0",
  saturationTo: "100",
  lightnessFrom: "0",
  lightnessTo: "100",
};
type Limits = typeof unrestricted;
const channels = ["hue", "saturation", "lightness"] as const;

export function rangeError(limits: Limits) {
  for (const channel of channels) {
    const max = channel === "hue" ? 359 : 100;
    const from = limits[`${channel}From`];
    const to = limits[`${channel}To`];
    if (
      [from, to].some((value) => !value || !Number.isInteger(+value) || +value < 0 || +value > max)
    )
      return `Enter whole numbers from 0 to ${max} for ${channel}.`;
    if (channel !== "hue" && +from > +to) return `The starting ${channel} must be at most ${to}%.`;
  }
}

function sample(from: number, to: number) {
  return from + Math.floor(Math.random() * (to - from + 1));
}

function isUnrestricted(limits: Limits) {
  return channels.every(
    (channel) =>
      +limits[`${channel}From`] === 0 && +limits[`${channel}To`] === +unrestricted[`${channel}To`],
  );
}

export function randomColor(limits = unrestricted) {
  if (isUnrestricted(limits)) {
    return (
      "#" +
      Math.floor(Math.random() * 0x1000000)
        .toString(16)
        .padStart(6, "0")
    );
  }
  const start = +limits.hueFrom;
  const end = +limits.hueTo;
  return hslToHex(
    sample(start, end < start ? end + 360 : end) % 360,
    sample(+limits.saturationFrom, +limits.saturationTo) / 100,
    sample(+limits.lightnessFrom, +limits.lightnessTo) / 100,
  );
}

export function previewColors(limits: Limits) {
  if (rangeError(limits)) return [];
  const start = +limits.hueFrom;
  const span = (+limits.hueTo - start + 360) % 360;
  return Array.from({ length: 9 }, (_, i) => {
    const fraction = i / 8;
    const channel = (key: "saturation" | "lightness") =>
      (+limits[`${key}From`] * (1 - fraction) + +limits[`${key}To`] * fraction) / 100;
    return hslToHex(start + span * fraction, channel("saturation"), channel("lightness"));
  });
}
type Preset = { name: string; limits: Limits };
const presetKey = "color-range-presets";
function loadPresets(): Preset[] {
  try {
    const items = JSON.parse(localStorage.getItem(presetKey) ?? "[]");
    if (Array.isArray(items))
      return items.filter(
        (item) =>
          typeof item?.name === "string" &&
          Object.keys(unrestricted).every((key) => typeof item.limits?.[key] === "string") &&
          !rangeError(item.limits),
      );
  } catch {
    /* Storage may be blocked. */
  }
  return [];
}
export function ColorRange({
  limits,
  onChange,
  error,
}: {
  limits: Limits;
  onChange: (limits: Limits) => void;
  error?: string;
}) {
  const [presets, setPresets] = useState(loadPresets);
  const [name, setName] = useState("");
  const [temporary, setTemporary] = useState(false);
  function store(next: Preset[]) {
    setPresets(next);
    try {
      localStorage.setItem(presetKey, JSON.stringify(next));
      setTemporary(false);
    } catch {
      setTemporary(true);
    }
  }
  return (
    <Card className="mt-4 block px-4 pt-1 pb-4 text-left">
      <h2 className="py-3 font-medium">
        Color range{error ? " — check limits" : !isUnrestricted(limits) ? " — active" : ""}
      </h2>
      <div className="mt-2 grid grid-cols-[1.5fr_1fr_1fr] items-center gap-2">
        <span />
        <span>From</span>
        <span>To</span>
        {channels.map((channel) => (
          <div className="contents" key={channel}>
            <span className="capitalize">
              {channel} {channel === "hue" ? "°" : "%"}
            </span>
            {(["From", "To"] as const).map((side) => {
              const key = `${channel}${side}` as const;
              return (
                <Input
                  key={key}
                  type="number"
                  min={0}
                  max={channel === "hue" ? 359 : 100}
                  aria-label={`${channel} ${side.toLowerCase()}`}
                  className="h-11 px-2"
                  value={limits[key]}
                  onChange={(event) => onChange({ ...limits, [key]: event.target.value })}
                />
              );
            })}
          </div>
        ))}
      </div>
      {!error && (
        <div
          className="mt-3 flex overflow-hidden rounded-lg"
          role="group"
          aria-label="Range preview"
        >
          {previewColors(limits).map((hex, i) => (
            <span key={i} className="h-8 flex-1" style={{ backgroundColor: hex }} title={hex}>
              <span aria-label={hex} role="img" />
            </span>
          ))}
        </div>
      )}
      <p className="my-3 text-sm">For reds, try 340° to 20°. Hue wraps through 0°.</p>
      {error && (
        <p role="alert" className="mb-2">
          {error}
        </p>
      )}
      <Button
        variant="secondary"
        type="button"
        className="h-11 cursor-pointer px-4"
        onClick={() => onChange(unrestricted)}
      >
        Reset range
      </Button>
      <details className="mt-3">
        <summary className="cursor-pointer">Range presets</summary>
        <form
          className="my-2 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!name.trim() || rangeError(limits)) return;
            store([
              { name: name.trim(), limits },
              ...presets.filter((p) => p.name !== name.trim()),
            ]);
            setName("");
          }}
        >
          <Input
            aria-label="Preset name"
            placeholder="Preset name"
            maxLength={40}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Button disabled={!name.trim() || !!rangeError(limits)} type="submit">
            {presets.some((p) => p.name === name.trim()) ? "Update" : "Save"} preset
          </Button>
        </form>
        {presets.map((p) => (
          <div className="flex justify-between gap-2" key={p.name}>
            <button className="break-all underline" onClick={() => onChange(p.limits)}>
              {p.name}
            </button>
            <Button
              variant="ghost"
              aria-label={"Delete " + p.name}
              onClick={() => store(presets.filter((item) => item !== p))}
            >
              Delete
            </Button>
          </div>
        ))}
        {temporary && <p role="status">Preset changes last only for this session.</p>}
      </details>
    </Card>
  );
}
