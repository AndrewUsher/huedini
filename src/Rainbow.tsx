import type { Hunt } from "./hunt";

export function Rainbow({ colors, latest }: Pick<Hunt, "colors" | "latest">) {
  return (
    <div className="relative mx-auto mt-4 mb-[0.45rem] w-[min(86%,18rem)]" aria-hidden="true">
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
              className={latest === i ? "motion-safe:animate-[draw_0.5s_ease-out]" : undefined}
            />
          );
        })}
      </svg>
      <span className="absolute inset-x-0 bottom-0 text-center text-[clamp(1rem,5vw,1.5rem)]">
        {colors.filter(Boolean).length} / 7
      </span>
    </div>
  );
}
