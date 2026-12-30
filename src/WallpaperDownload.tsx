import { Card } from "@/components/glass/card";
import { Button } from "@/components/glass/button";
import { useState } from "react";

const sizes = [
  { orientation: "Portrait", width: 2304, height: 4096 },
  { orientation: "Landscape", width: 4096, height: 2304 },
  { orientation: "Square", width: 2048, height: 2048 },
];

export function WallpaperDownload({ color }: { color: string }) {
  return (
    <Card className="mt-4 block px-4 py-1 text-left">
      <h2 className="py-3 font-medium">Download wallpaper</h2>
      <div className="grid gap-2 pb-3">
        <p className="flex items-center gap-2 text-sm">
          <span
            className="size-5 rounded border border-white/50"
            style={{ backgroundColor: color }}
          />
          Solid PNG · {color}
        </p>
        <DownloadButtons color={color} />
      </div>
    </Card>
  );
}

type DownloadProps = {
  color: string;
  gradient?: { end: string; angle: number };
};

export function DownloadButtons({ color, gradient }: DownloadProps) {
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
    let name = color.slice(1);
    if (gradient) {
      const { end, angle } = gradient;
      // CSS angles run clockwise from up. Project the rectangle onto that axis
      // so the gradient reaches its stops at opposite corners.
      const radians = (angle * Math.PI) / 180;
      const x = Math.sin(radians);
      const y = -Math.cos(radians);
      const halfLength = (width * Math.abs(x) + height * Math.abs(y)) / 2;
      const dx = x * halfLength;
      const dy = y * halfLength;
      const fill = context.createLinearGradient(
        width / 2 - dx,
        height / 2 - dy,
        width / 2 + dx,
        height / 2 + dy,
      );
      fill.addColorStop(0, color);
      fill.addColorStop(1, end);
      context.fillStyle = fill;
      name += `-${end.slice(1)}-${angle}deg`;
    } else {
      context.fillStyle = color;
    }
    context.fillRect(0, 0, width, height);
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    if (link.href === "data:,") {
      setFailed(true);
      return;
    }
    setFailed(false);
    link.download = `${name}-${width}x${height}.png`;
    link.click();
  }

  return (
    <div role="group" aria-label={gradient ? "Gradient PNG" : "Solid PNG"} className="grid gap-2">
      {sizes.map(({ orientation, width, height }) => (
        <Button
          variant="secondary"
          key={orientation}
          type="button"
          className="flex h-auto min-h-11 cursor-pointer flex-wrap items-center justify-between gap-x-2 rounded-lg border border-white/50 px-3"
          onClick={() => download(width, height)}
        >
          {orientation}{" "}
          <span className="text-sm tabular-nums">
            {width} × {height} px
          </span>
        </Button>
      ))}
      {failed && <p role="alert">Couldn’t create the PNG. Please try again.</p>}
    </div>
  );
}
