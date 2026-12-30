import { CopyText } from "./CopyText";
export function rainbowCss(colors: string[]) {
  const stops = colors.map(
    (hex, i) => `${hex} ${(100 * i) / colors.length}% ${(100 * (i + 1)) / colors.length}%`,
  );
  return `background-image: linear-gradient(to bottom, ${stops.join(", ")});`;
}
export function RainbowCopy({ colors }: { colors: string[] }) {
  return <CopyText label="Copy rainbow CSS" text={rainbowCss(colors)} />;
}
