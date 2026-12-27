import { colorMetrics } from "./color";

const neutrals = ["Newspaper", "Printer Dust", "Office Carpet", "Pigeon"];
// Hue families centered every 30 degrees, starting at red.
const families = [
  ["Ketchup", "Fire Engine", "Tomato", "Lobster"],
  ["Cheese Puff", "Traffic Cone", "Marmalade", "Carrot"],
  ["Custard", "Rubber Duck", "Banana", "School Bus"],
  ["Pickle", "Wasabi", "Lime", "Pea Soup"],
  ["Broccoli", "Lawn", "Frog", "Spinach"],
  ["Mint Jelly", "Sea Glass", "Mouthwash", "Seaweed"],
  ["Pool Water", "Glacier", "Slushie", "Lagoon"],
  ["Denim", "Blue Jay", "Rain Barrel", "Sky"],
  ["Blueberry", "Ballpoint Pen", "Blueprint", "Blue Screen"],
  ["Eggplant", "Grape Soda", "Wizard Robe", "Lavender"],
  ["Disco Orchid", "Dragon Fruit", "Fuchsia", "Alien Jam"],
  ["Flamingo", "Bubble Gum", "Raspberry", "Pink Lemonade"],
];

const dark = ["Midnight", "Suspiciously Burnt", "Moonless", "Gothic"];
const medium = ["Slightly Damp", "Overconfident", "Unsupervised", "Emotionally Available"];
const light = ["Sun-Bleached", "Ghostly", "Whipped", "Barely There"];

export function paintName(hex: string) {
  const { hue, sum, delta } = colorMetrics(hex);
  const lightness = sum / 510;
  const adjectives = lightness < 0.3 ? dark : lightness > 0.7 ? light : medium;
  const nouns = delta < 20 ? neutrals : families[Math.round(hue / 30) % families.length];
  const value = parseInt(hex.slice(1), 16);
  const seed = value ^ (value >>> 9) ^ (value >>> 18);
  return `${adjectives[seed % adjectives.length]} ${nouns[Math.floor(seed / adjectives.length) % nouns.length]}`;
}
