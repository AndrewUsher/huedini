import { Button } from "@/components/glass/button";
import { useRef, useState } from "react";
import { restoreFavorites, saveFavorites } from "./favoriteStorage";

type Props = {
  color: string;
  onSelect: (color: string) => void;
};

export function Favorites({ color, onSelect }: Props) {
  const [{ colors, sessionOnly }, setFavorites] = useState(restoreFavorites);
  const toggleButton = useRef<HTMLButtonElement>(null);
  const saved = colors.includes(color);

  function toggle(hex: string) {
    const next = colors.includes(hex) ? colors.filter((item) => item !== hex) : [hex, ...colors];
    setFavorites({ colors: next, sessionOnly: sessionOnly || !saveFavorites(next) });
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
    </section>
  );
}
