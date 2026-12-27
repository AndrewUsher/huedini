import { classify, reduceHunt, restoreHunt, stripes, type Action, type Hunt } from "./hunt";

export interface Win {
  completedAt: number;
  rolls: number;
  colors: string[];
}

const key = "rainbow-gallery-v1";
const limit = 10;

function validWin(win: Win) {
  return (
    win &&
    Number.isSafeInteger(win.completedAt) &&
    Number.isFinite(new Date(win.completedAt).getTime()) &&
    Number.isSafeInteger(win.rolls) &&
    win.rolls >= stripes.length &&
    Array.isArray(win.colors) &&
    win.colors.length === stripes.length &&
    win.colors.every(
      (color, i) =>
        typeof color === "string" && /^#[a-f0-9]{6}$/i.test(color) && classify(color) === i,
    )
  );
}

export function restoreGallery(): Win[] {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(data) ? data.filter(validWin).slice(0, limit) : [];
  } catch {
    return [];
  }
}

export function saveGallery(wins: Win[]) {
  try {
    if (wins.length) localStorage.setItem(key, JSON.stringify(wins));
    else localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function restoreGame() {
  return { hunt: restoreHunt(), wins: restoreGallery() };
}

export function reduceGame(
  state: { hunt: Hunt; wins: Win[] },
  action: Action | { type: "clearGallery" },
) {
  if (action.type === "clearGallery") return { ...state, wins: [] };
  const hunt = reduceHunt(state.hunt, action);
  if (hunt === state.hunt) return state;
  if (action.type === "roll" && hunt.colors.every((color) => color !== null)) {
    const win = { completedAt: action.time, rolls: hunt.rolls, colors: hunt.colors };
    return { hunt, wins: [win, ...state.wins].slice(0, limit) };
  }
  return { hunt, wins: state.wins };
}
