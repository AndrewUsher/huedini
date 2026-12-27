import { channels } from "./color";

// Each silhouette starts at the left cheek and ends at the right cheek.
const silhouettes = [
  ["kitten", "M4 10V4H6V5H7V6H8V7H14V6H15V5H16V4H18V10"],
  ["bunny", "M4 10V8H6V2H9V7H13V2H16V8H18V10"],
  ["bear", "M4 10V8H3V5H4V4H8V5H9V7H13V5H14V4H18V5H19V8H18V10"],
  ["slime", "M4 10V8H6V7H8V6H10V4H9V3H13V4H12V6H14V7H16V8H18V10"],
];
const eyes = [
  ["bright", "M7 10h2v3H7zM13 10h2v3h-2z"],
  ["sleepy", "M6 12h3v1H6zM13 12h3v1h-3z"],
  ["happy", "M6 12v-1h1v-1h1v1h1v1H8v-1H7v1zM13 12v-1h1v-1h1v1h1v1h-1v-1h-1v1z"],
  ["winking", "M7 10h2v3H7zM13 12h3v1h-3z"],
];
const accessories = [
  ["a bow tie", "M8 15h2v1h2v-1h2v3h-2v-1h-2v1H8z"],
  ["a scarf", "M4 15h14v2h-2v3h-2v-3H4z"],
  ["a heart pendant", "M8 15h2v1h2v-1h2v1h-1v1h-1v1h-2v-1H9v-1H8z"],
  ["a striped sweater", "M4 15h14v1H4zM5 17h12v1H5z"],
];

export function PixelPet({ color }: { color: string }) {
  // Permute the byte with an odd multiplier, then take its top two bits.
  const [shape, gaze, outfit] = channels(color).map((byte) => ((byte * 13) & 255) >> 6);
  const [species, head] = silhouettes[shape];
  const [expression, face] = eyes[gaze];
  const [accessory, clothing] = accessories[outfit];

  return (
    <details className="mx-auto mt-2 w-fit">
      <summary className="mx-auto w-fit cursor-pointer rounded-lg px-3 py-3 text-sm hover:bg-white/15">
        Pixel pet
      </summary>
      <svg
        aria-hidden="true"
        className="mx-auto"
        width="132"
        height="132"
        viewBox="0 0 22 22"
        shapeRendering="crispEdges"
        fill="currentColor"
      >
        <path
          fill={color}
          stroke="currentColor"
          strokeWidth="2"
          d={head + "H19V15H18V18H16V20H13V19H9V20H6V18H4V15H3V10Z"}
        />
        <path d={face} />
        <path d="M10 13h2v1h-2z" />
        <path d={clothing} />
      </svg>
      <p>
        A {species} with {expression} eyes and {accessory}.
      </p>
    </details>
  );
}
