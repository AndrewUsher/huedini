import { channels } from "./color";

// Each silhouette starts at the left cheek and ends at the right cheek.
const silhouettes = [
  "M4 10V4H6V5H7V6H8V7H14V6H15V5H16V4H18V10", // kitten
  "M4 10V8H6V2H9V7H13V2H16V8H18V10", // bunny
  "M4 10V8H3V5H4V4H8V5H9V7H13V5H14V4H18V5H19V8H18V10", // bear
  "M4 10V8H6V7H8V6H10V4H9V3H13V4H12V6H14V7H16V8H18V10", // slime
];
const eyes = [
  "M7 10h2v3H7zM13 10h2v3h-2z", // bright
  "M6 12h3v1H6zM13 12h3v1h-3z", // sleepy
  "M6 12v-1h1v-1h1v1h1v1H8v-1H7v1zM13 12v-1h1v-1h1v1h1v1h-1v-1h-1v1z", // happy
  "M7 10h2v3H7zM13 12h3v1h-3z", // winking
];
const accessories = [
  "M8 15h2v1h2v-1h2v3h-2v-1h-2v1H8z", // a bow tie
  "M4 15h14v2h-2v3h-2v-3H4z", // a scarf
  "M8 15h2v1h2v-1h2v1h-1v1h-1v1h-2v-1H9v-1H8z", // a heart pendant
  "M4 15h14v1H4zM5 17h12v1H5z", // a striped sweater
];

export function PixelPet({ color }: { color: string }) {
  // Permute the byte with an odd multiplier, then take its top two bits.
  const [shape, gaze, outfit] = channels(color).map((byte) => ((byte * 13) & 255) >> 6);

  return (
    <svg
      role="img"
      aria-label="Pixel pet"
      className="mb-3 size-[66px] md:absolute md:left-4 md:top-3 lg:size-[132px]"
      viewBox="0 0 22 22"
      shapeRendering="crispEdges"
      fill="currentColor"
    >
      <path
        fill={color}
        stroke="currentColor"
        strokeWidth="2"
        d={silhouettes[shape] + "H19V15H18V18H16V20H13V19H9V20H6V18H4V15H3V10Z"}
      />
      <path d={eyes[gaze]} />
      <path d="M10 13h2v1h-2z" />
      <path d={accessories[outfit]} />
    </svg>
  );
}
