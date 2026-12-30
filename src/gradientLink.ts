export function readGradient(hash: string) {
  const match = /^#gradient-([a-f0-9]{6})-([a-f0-9]{6})-(\d{1,3})$/i.exec(hash.toLowerCase());
  if (!match || Number(match[3]) > 360) return;
  return { start: "#" + match[1], end: "#" + match[2], angle: Number(match[3]) };
}
export function gradientLink(start: string, end: string, angle: number) {
  const url = new URL(location.href);
  url.hash = `gradient-${start.slice(1)}-${end.slice(1)}-${angle}`;
  return url.href;
}
