import { Analytics } from "@vercel/analytics/react";
import { Button } from "@/components/glass/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/glass/tabs";
import { useDaily } from "./daily";
import { Cauldron } from "./Cauldron";
import { GuessTheHex } from "./GuessTheHex";
import { PixelPet } from "./PixelPet";
import { paintName } from "./paintName";
import { Slideshow } from "./Slideshow";
import { ImagePicker } from "./ImagePicker";
import { ColorPalette } from "./ColorPalette";
import { ColorScale } from "./ColorScale";
import { ColorRange, randomColor, rangeError, unrestricted } from "./ColorRange";
import { ContrastChecker } from "./ContrastChecker";
import { readGradient } from "./gradientLink";
import { GradientPreview } from "./GradientPreview";
import { WallpaperDownload } from "./WallpaperDownload";
import { useFavorites, Favorites } from "./Favorites";
import { CustomColor } from "./CustomColor";
import { ColorCode } from "./ColorCode";
import { saveHunt } from "./hunt";
import { reduceGame, restoreGame, saveGallery } from "./gallery";
import { RainbowGallery } from "./RainbowGallery";
import { RainbowHunt } from "./RainbowHunt";
import { useEffect, useState, useReducer, useRef } from "react";
import { textColor, formats, type Format } from "./color";
import { FormatSelector } from "./FormatSelector";

function restoreFormat(): Format {
  try {
    const saved = localStorage.getItem("color-format");
    return formats.find((option) => option === saved) ?? "hex";
  } catch {
    return "hex";
  }
}

export function App() {
  const [shared] = useState(() => readGradient(location.hash));
  const favorites = useFavorites();
  const copyButton = useRef<HTMLButtonElement>(null);
  const [{ colors, index }, setHistory] = useState(() => ({
    colors: [
      shared?.start ??
        (/^#[0-9a-f]{6}$/i.test(location.hash) ? location.hash.toLowerCase() : randomColor()),
    ],
    index: 0,
  }));
  const color = colors[index];

  function addColor(next: string) {
    setHistory(({ colors, index }) => {
      const entries = [...colors.slice(0, index + 1), next].slice(-30);
      return { colors: entries, index: entries.length - 1 };
    });
  }

  const [format, setFormat] = useState(restoreFormat);
  function changeFormat(next: Format) {
    setFormat(next);
    try {
      localStorage.setItem("color-format", next);
    } catch {
      // Keep the choice in memory when storage is unavailable.
    }
  }

  const daily = useDaily();
  const [{ hunt: standard, wins }, dispatch] = useReducer(reduceGame, undefined, restoreGame);
  const date = standard.active ? null : daily.active;
  const hunt = date ? daily.runs[date] : standard;
  const previousWins = useRef(wins);
  const [galleryFailed, setGalleryFailed] = useState(false);
  useEffect(() => {
    if (wins === previousWins.current) return;
    previousWins.current = wins;
    setGalleryFailed(!saveGallery(wins));
  }, [wins]);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => saveHunt(standard), [standard]);

  const [guessing, setGuessing] = useState(false);
  const [limits, setLimits] = useState(unrestricted);
  const error = date ? undefined : rangeError(limits);
  const finished = !!date && hunt.colors.every(Boolean);

  const [tab, setTab] = useState(shared ? "Export" : hunt.active ? "Games" : "Color");

  function roll() {
    if (date) {
      const next = daily.roll();
      if (next) addColor(next);
      return;
    }
    const color = randomColor(limits);
    addColor(color);
    dispatch({ type: "roll", color, time: Date.now() });
  }

  useEffect(() => {
    if (guessing) return;
    function handleKey(event: KeyboardEvent) {
      if (
        event.isComposing ||
        event.defaultPrevented ||
        event.altKey ||
        event.metaKey ||
        event.ctrlKey
      )
        return;

      if (event.key.toLowerCase() === "c" && !event.shiftKey && !event.repeat) {
        const target = event.target;
        if (
          target instanceof Element &&
          (target.closest(
            'input:not([type="radio"]), textarea, select, [role="combobox"], [role="listbox"], [role="option"], [role="textbox"], [contenteditable]',
          ) ||
            (target instanceof HTMLElement && target.isContentEditable))
        )
          return;
        event.preventDefault();
        copyButton.current?.click();
        return;
      }

      if (
        event.key !== " " ||
        (event.target !== document.body && event.target !== document.documentElement)
      )
        return;
      event.preventDefault();
      if (!event.repeat) button.current?.click();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [guessing]);

  if (guessing) return <GuessTheHex onExit={() => setGuessing(false)} />;

  return (
    <main
      data-playing={hunt.active}
      style={{ backgroundColor: color, color: textColor(color) }}
      className="group relative min-h-dvh compact:data-[playing=true]:pt-4 [&_button:focus-visible]:outline-3 [&_button:focus-visible]:outline-white [&_button:focus-visible]:shadow-[0_0_0_6px_#141528] px-4 pt-2 xl:pt-9 text-center motion-safe:transition-colors motion-safe:duration-750"
    >
      <PixelPet color={color} />
      <h1 className="mb-5 compact:group-data-[playing=true]:mb-4 narrow:group-data-[playing=true]:text-[1.65rem] text-4xl sm:text-[2.7rem]">
        Huedini
      </h1>
      <Button
        variant="glass"
        type="button"
        ref={button}
        disabled={!!error || finished}
        onClick={roll}
        className="mb-3 h-14 w-full max-w-[26rem] text-2xl"
      >
        Generate color
      </Button>
      <p className="mb-5 compact:group-data-[playing=true]:mb-4 text-2xl">
        {finished
          ? "Daily rainbow complete! Press C to copy"
          : "Press Space to generate or C to copy"}
      </p>
      <ColorCode key={color + format} color={color} format={format} buttonRef={copyButton} />
      <FormatSelector format={format} onChange={changeFormat} />
      <details className="mx-auto mt-2 w-fit">
        <summary className="glass mx-auto w-fit cursor-pointer rounded-button px-4 py-2 text-sm">
          Paint name
        </summary>
        <p className="text-xl italic">{paintName(color)}</p>
      </details>
      <div role="group" aria-label="Color history" className="mx-auto mt-2 flex w-fit gap-2">
        {(["Back", "Forward"] as const).map((label, i) => {
          const target = index + (i === 0 ? -1 : 1);
          return (
            <Button
              variant="glass"
              key={label}
              type="button"
              disabled={target < 0 || target >= colors.length}
              onClick={() => setHistory({ colors, index: target })}
              className="h-11 w-30 cursor-pointer text-white disabled:cursor-default disabled:text-white/50"
            >
              {label}
            </Button>
          );
        })}
      </div>
      <details className="mx-auto mt-2 max-w-[26rem]">
        <summary className="cursor-pointer text-sm">Recent colors ({colors.length})</summary>
        <ol className="mt-2 flex flex-wrap justify-center gap-2">
          {colors.map((hex, i) => (
            <li key={i}>
              <button
                aria-label={`History ${i + 1}: ${hex}`}
                aria-current={index === i}
                title={hex}
                className="size-11 rounded-lg border border-white ring-black aria-current:ring-2"
                style={{ backgroundColor: hex, color: textColor(hex) }}
                onClick={() => setHistory({ colors, index: i })}
              >
                {index === i ? "✓" : null}
              </button>
            </li>
          ))}
        </ol>
      </details>
      <Tabs value={tab} onValueChange={setTab} className="mx-auto mt-5 max-w-[26rem] pb-8">
        <TabsList aria-label="Color tools" className="w-full">
          {["Color", "Palette", "Export", "Games"].map((name) => (
            <TabsTrigger
              key={name}
              value={name}
              className="h-11 cursor-pointer px-1 text-white/85 data-[state=active]:text-white"
            >
              {name}
            </TabsTrigger>
          ))}
        </TabsList>
        {error && tab !== "Color" && (
          <Button
            variant="glass"
            type="button"
            className="underline"
            onClick={() => setTab("Color")}
          >
            Check color range limits
          </Button>
        )}
        <TabsContent value="Color" forceMount hidden={tab !== "Color"}>
          <Favorites favorites={favorites} color={color} onSelect={addColor} />
          {!hunt.active && (
            <Slideshow
              onAdvance={roll}
              disabled={!!error}
              favorites={favorites.colors}
              color={color}
              onSelect={addColor}
            />
          )}
          {!hunt.active && <CustomColor onApply={addColor} />}
          {!date && <ColorRange limits={limits} onChange={setLimits} error={error} />}
          {!hunt.active && <ImagePicker onApply={addColor} />}
        </TabsContent>
        <TabsContent value="Palette" forceMount hidden={tab !== "Palette"}>
          <ColorPalette color={color} onSelect={addColor} />
          <ColorScale color={color} onSelect={addColor} />
          <ContrastChecker background={color} />
          {!hunt.active && <Cauldron color={color} onApply={addColor} />}
        </TabsContent>
        <TabsContent value="Export" forceMount hidden={tab !== "Export"}>
          <GradientPreview initial={shared} color={color} />
          <WallpaperDownload color={color} />
        </TabsContent>
        <TabsContent value="Games" forceMount hidden={tab !== "Games"}>
          {!hunt.active && (
            <Button
              variant="glass"
              type="button"
              onClick={() => setGuessing(true)}
              className="mt-5 min-h-11 cursor-pointer px-5 text-white"
            >
              Start Guess the Hex
            </Button>
          )}
          <RainbowHunt
            key={date ?? "standard"}
            dailyDate={date}
            hunt={hunt}
            dispatch={date ? daily.exit : dispatch}
            focusRoll={() => button.current?.focus({ preventScroll: true })}
          />
          <p className="mt-4 text-sm">
            Daily streak · {daily.streaks.current} {daily.streaks.current === 1 ? "day" : "days"} ·
            Longest {daily.streaks.longest}
          </p>
          {!standard.active &&
            daily.dates.map((day) => {
              if (day === date) return null;
              const run = daily.runs[day];
              const verb = run?.colors.every(Boolean) ? "View" : run ? "Resume" : "Start";
              return (
                <Button
                  variant="glass"
                  type="button"
                  key={day}
                  className="mx-auto my-3 flex h-auto min-h-11 whitespace-normal cursor-pointer px-5 py-2 text-sm text-white"
                  onClick={() => {
                    daily.open(day);
                    button.current?.focus({ preventScroll: true });
                  }}
                >
                  {verb} Daily Rainbow Hunt · {day} UTC
                </Button>
              );
            })}
          <RainbowGallery
            wins={wins}
            failed={galleryFailed}
            onClear={() => dispatch({ type: "clearGallery" })}
          />
        </TabsContent>
      </Tabs>
      <Analytics />
    </main>
  );
}
