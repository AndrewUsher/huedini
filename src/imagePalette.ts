import { toHex } from "./color";

export function dominantColors(data: ArrayLike<number>) {
  const bins = new Map<number, { count: number; hex: string }>();
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    const r = data[i],
      g = data[i + 1],
      b = data[i + 2];
    const key = (r >> 5) * 64 + (g >> 5) * 8 + (b >> 5);
    const bin = bins.get(key);
    if (bin) bin.count++;
    else bins.set(key, { count: 1, hex: toHex([r, g, b]) });
  }
  return [...bins.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
    .map((bin) => bin.hex);
}

export function imagePalette(image: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.min(96, image.naturalWidth);
  canvas.height = Math.min(96, image.naturalHeight);
  const context = canvas.getContext("2d");
  if (!context) return [];
  context.imageSmoothingEnabled = false;
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return dominantColors(context.getImageData(0, 0, canvas.width, canvas.height).data);
}
