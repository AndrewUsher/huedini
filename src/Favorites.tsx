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
      <button
        ref={toggleButton}
        type="button"
        onClick={() => toggle(color)}
        className="h-11 w-62 cursor-pointer rounded-xl bg-[#141528] hover:bg-black"
      >
        <span aria-hidden="true">{saved ? "★" : "☆"} </span>
        {saved ? "Remove favorite" : "Save favorite"}
      </button>
      {sessionOnly && (
        <p role="status" className="mt-2 rounded-xl bg-[#141528] p-2 text-sm">
          Storage unavailable. Changes to favorites last only for this session.
        </p>
      )}
      {colors.length > 0 && (
        <ul className="mt-2 flex flex-wrap justify-center gap-2">
          {colors.map((hex) => (
            <li key={hex} className="flex rounded-xl bg-[#141528]">
              <button
                type="button"
                aria-label={`Use ${hex}`}
                aria-current={hex === color}
                title={hex}
                onClick={() => {
                  if (hex !== color) onSelect(hex);
                }}
                className="size-11 cursor-pointer rounded-xl p-1.5 hover:bg-black"
              >
                <span
                  className="block size-full rounded-lg border border-white/60"
                  style={{ backgroundColor: hex }}
                />
              </button>
              <button
                type="button"
                aria-label={`Remove ${hex} from favorites`}
                onClick={() => {
                  toggle(hex);
                  toggleButton.current?.focus();
                }}
                className="size-11 cursor-pointer rounded-xl text-xl hover:bg-black"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
