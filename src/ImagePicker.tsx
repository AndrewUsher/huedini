import { Card } from "@/components/glass/card";
import { Button } from "@/components/glass/button";
import { Input } from "@/components/glass/input";
import { useEffect, useState } from "react";
import { toHex } from "./color";

export function ImagePicker({ onApply }: { onApply: (color: string) => void }) {
  const [url, setUrl] = useState("");
  const [message, setMessage] = useState("");

  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );

  function clear(feedback = "") {
    setUrl("");
    setMessage(feedback);
  }

  return (
    <Card className="mt-4 block px-4 py-1 text-left">
      <h2 className="py-3 font-medium">Pick a color from an image</h2>
      <div className="grid gap-3 pb-3 text-sm">
        <label>
          Choose a PNG or JPEG. Your image stays on this device.
          <Input
            className="mt-2 block h-12 p-1 file:mr-2 file:cursor-pointer file:rounded-control file:bg-fill-strong file:px-3 file:h-10"
            type="file"
            accept="image/png,image/jpeg"
            onChange={({ currentTarget: input }) => {
              const file = input.files?.[0];
              if (!file) return;
              input.value = "";
              if (file.type !== "image/png" && file.type !== "image/jpeg") {
                clear("Unsupported file. Choose a PNG or JPEG.");
                return;
              }
              setMessage("");
              setUrl(URL.createObjectURL(file));
            }}
          />
        </label>
        {url && (
          <>
            <p>
              Tap a pixel to apply its RGB at full opacity. Fully transparent pixels leave your
              color unchanged.
            </p>
            <img
              key={url}
              src={url}
              alt="Select a pixel from your image"
              draggable={false}
              className="mx-auto max-h-[60vh] w-auto cursor-crosshair bg-white"
              onError={() => clear("Couldn’t open this image. Try another PNG or JPEG.")}
              onClick={({ currentTarget: image, clientX, clientY }) => {
                if (!image.naturalWidth) return;
                const { left, top, width, height } = image.getBoundingClientRect();
                const x = Math.min(
                  image.naturalWidth - 1,
                  Math.max(0, Math.floor(((clientX - left) * image.naturalWidth) / width)),
                );
                const y = Math.min(
                  image.naturalHeight - 1,
                  Math.max(0, Math.floor(((clientY - top) * image.naturalHeight) / height)),
                );
                const canvas = document.createElement("canvas");
                canvas.width = canvas.height = 1;
                const context = canvas.getContext("2d");
                if (!context) {
                  setMessage("This browser couldn’t read the pixel.");
                  return;
                }
                context.drawImage(image, x, y, 1, 1, 0, 0, 1, 1);
                const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
                if (!a) {
                  setMessage("That pixel is fully transparent. Your color hasn’t changed.");
                  return;
                }
                const color = toHex([r, g, b]);
                onApply(color);
                setMessage("Applied " + color);
              }}
            />
            <Button
              variant="ghost"
              type="button"
              className="cursor-pointer underline"
              onClick={() => clear()}
            >
              Remove image
            </Button>
          </>
        )}
        <p role="status" className="empty:hidden">
          {message}
        </p>
      </div>
    </Card>
  );
}
