import { useState } from "react";

const sizes = [
  { orientation: "Portrait", width: 2304, height: 4096 },
  { orientation: "Landscape", width: 4096, height: 2304 },
];

export function WallpaperDownload({ color }: { color: string }) {
  const [failed, setFailed] = useState(false);

  function download(width: number, height: number) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) {
      setFailed(true);
      return;
    }
    context.fillStyle = color;
    context.fillRect(0, 0, width, height);
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    if (link.href === "data:,") {
      setFailed(true);
      return;
    }
    setFailed(false);
    link.download = `${color.slice(1)}-${width}x${height}.png`;
    link.click();
  }

  return (
    <details className="mx-auto mt-4 max-w-[26rem] rounded-xl bg-[#141528] px-3 text-left text-white">
      <summary className="cursor-pointer py-3">Download wallpaper</summary>
      <div className="grid gap-2 pb-3">
        <p className="flex items-center gap-2 text-sm">
          <span
            className="size-5 rounded border border-white/50"
            style={{ backgroundColor: color }}
          />
          Solid PNG · {color}
        </p>
        {sizes.map(({ orientation, width, height }) => (
          <button
            key={orientation}
            type="button"
            className="flex min-h-11 cursor-pointer flex-wrap items-center justify-between gap-x-2 rounded-lg border border-white/50 px-3 hover:bg-black"
            onClick={() => download(width, height)}
          >
            {orientation}{" "}
            <span className="text-sm tabular-nums">
              {width} × {height} px
            </span>
          </button>
        ))}
        {failed && <p role="alert">Couldn’t create the PNG. Please try again.</p>}
      </div>
    </details>
  );
}
