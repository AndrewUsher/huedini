import { Button } from "@/components/glass/button";
import { useState } from "react";
import { stripes } from "./hunt";

function download(colors: string[], rolls: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 2400;
  canvas.height = 1600;
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;

  ctx.fillStyle = "#141528";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = "center";
  ctx.lineCap = "round";
  ctx.lineWidth = 80;
  colors.forEach((hex, i) => {
    ctx.beginPath();
    ctx.arc(1200, 1080, 940 - i * 94, Math.PI, 2 * Math.PI);
    ctx.strokeStyle = hex;
    ctx.stroke();

    const x = 300 + i * 300;
    ctx.fillStyle = hex;
    ctx.fillRect(x - 110, 1250, 220, 28);
    ctx.fillStyle = "white";
    ctx.font = "bold 44px sans-serif";
    ctx.fillText(stripes[i].name, x, 1360);
    ctx.font = "42px monospace";
    ctx.fillText(hex, x, 1430);
  });

  ctx.font = "bold 54px sans-serif";
  ctx.fillText("Rainbow Hunt", 1200, 950);
  ctx.font = "46px sans-serif";
  ctx.fillText(`${rolls} rolls`, 1200, 1030);

  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  if (link.href === "data:,") return false;
  link.download = `rainbow-hunt-${rolls}-rolls.png`;
  link.click();
  return true;
}

export function RainbowDownload({ colors, rolls }: { colors: string[]; rolls: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="mt-4">
      <Button
        variant="secondary"
        type="button"
        className="min-h-11 cursor-pointer rounded-full border border-white/50 px-4 text-sm hover:bg-white/10"
        onClick={() => setFailed(!download(colors, rolls))}
      >
        Download rainbow PNG
      </Button>
      {failed && <p role="alert">Couldn’t create the PNG. Please try again.</p>}
    </div>
  );
}
