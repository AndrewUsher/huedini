import { Button } from "@/components/glass/button";
import { useEffect, useRef, useState } from "react";
import { favoriteKey, decode, restoreFavorites, saveFavorites } from "./favoriteStorage";

type Props = {
  favorites: ReturnType<typeof useFavorites>;
  color: string;
  onSelect: (color: string) => void;
};

export function useFavorites() {
  const [{ colors, sessionOnly }, setFavorites] = useState(restoreFavorites);
  const [removed, setRemoved] = useState<{ hex: string; index: number }>();
  useEffect(() => {
    if (sessionOnly) return;
    function sync(event: StorageEvent) {
      if (event.key !== favoriteKey && event.key !== null) return;
      if (event.storageArea && event.storageArea !== window.localStorage) return;
      setRemoved(undefined);
      setFavorites({ colors: decode(event.newValue) ?? [], sessionOnly: false });
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [sessionOnly]);
  return { colors, sessionOnly, setFavorites, removed, setRemoved };
}
export function Favorites({ color, onSelect, favorites }: Props) {
  const { colors, sessionOnly, setFavorites, removed, setRemoved } = favorites;
  const toggleButton = useRef<HTMLButtonElement>(null);
  const saved = colors.includes(color);

  const [backup, setBackup] = useState<string[] | null>();
  const additions = backup?.filter((hex) => !colors.includes(hex));
  function update(next: string[]) {
    setFavorites({ colors: next, sessionOnly: sessionOnly || !saveFavorites(next) });
  }
  function toggle(hex: string) {
    const index = colors.indexOf(hex);
    setRemoved(index < 0 ? undefined : { hex, index });
    const next = colors.includes(hex) ? colors.filter((item) => item !== hex) : [hex, ...colors];
    update(next);
  }

  return (
    <section aria-label="Favorites" className="mx-auto mt-2 max-w-[26rem] text-white">
      <Button
        variant="glass"
        ref={toggleButton}
        type="button"
        onClick={() => toggle(color)}
        className="h-11 w-62 cursor-pointer"
      >
        <span aria-hidden="true">{saved ? "★" : "☆"} </span>
        {saved ? "Remove favorite" : "Save favorite"}
      </Button>
      {removed && !colors.includes(removed.hex) && (
        <div className="glass mt-2 rounded-control text-sm" role="status">
          Removed {removed.hex}{" "}
          <Button
            variant="ghost"
            onClick={() => {
              const next = [...colors];
              next.splice(removed.index, 0, removed.hex);
              update(next);
              setRemoved(undefined);
              toggleButton.current?.focus();
            }}
          >
            Undo
          </Button>
        </div>
      )}
      {sessionOnly && (
        <p role="status" className="glass rounded-control mt-2 p-2 text-sm">
          Storage unavailable. Changes to favorites last only for this session.
        </p>
      )}
      {colors.length > 0 && (
        <ul className="mt-2 flex flex-wrap justify-center gap-2">
          {colors.map((hex) => (
            <li key={hex} className="glass flex rounded-button">
              <Button
                variant="ghost"
                type="button"
                aria-label={`Use ${hex}`}
                aria-current={hex === color}
                title={hex}
                onClick={() => {
                  if (hex !== color) onSelect(hex);
                }}
                className="size-11 cursor-pointer rounded-xl p-1.5"
              >
                <span
                  className="block size-full rounded-lg border border-white/60"
                  style={{ backgroundColor: hex }}
                />
              </Button>
              <Button
                variant="ghost"
                type="button"
                aria-label={`Remove ${hex} from favorites`}
                onClick={() => {
                  toggle(hex);
                  toggleButton.current?.focus();
                }}
                className="size-11 p-0 text-xl"
              >
                ×
              </Button>
            </li>
          ))}
        </ul>
      )}
      <details className="glass mt-2 rounded-control p-2 text-sm">
        <summary className="cursor-pointer">Back up or restore favorites</summary>
        <a
          className="block py-2 underline"
          download="huedini-favorites.json"
          href={"data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(colors))}
        >
          Download favorites JSON
        </a>
        <label>
          Import favorites JSON
          <input
            type="file"
            className="block w-full py-2"
            accept=".json,application/json"
            onChange={async (event) => {
              const input = event.currentTarget;
              const file = input.files?.[0];
              if (!file) return;
              input.value = "";
              input.disabled = true;
              setBackup(undefined);
              try {
                setBackup(decode(await file.text(), true));
              } catch {
                setBackup(null);
              } finally {
                input.disabled = false;
              }
            }}
          />
        </label>
        {backup === null && (
          <p role="alert">Invalid favorites file. Choose a JSON array of colors.</p>
        )}
        {additions && (
          <>
            <p className="max-h-32 overflow-auto">
              {additions.length} new {additions.length === 1 ? "color" : "colors"} ·{" "}
              {additions.join(", ")}
            </p>
            <Button
              disabled={!additions.length}
              onClick={() => {
                update([...colors, ...additions]);
                setBackup(undefined);
              }}
            >
              Merge favorites
            </Button>
            <Button variant="ghost" onClick={() => setBackup(undefined)}>
              Cancel import
            </Button>
          </>
        )}
      </details>
    </section>
  );
}
