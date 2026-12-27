import { afterEach, describe, expect, it, vi } from "vitest";
import {
  classify,
  freshHunt,
  reduceHunt,
  restoreHunt,
  saveHunt,
  stripeIndex,
  type Hunt,
} from "./hunt";

const rainbow = ["#ff0000", "#ff8000", "#ffff00", "#00ff00", "#0080ff", "#8000ff", "#ff00ff"];
function roll(state: Hunt, color: string) {
  return reduceHunt(state, { type: "roll", color, time: 0 });
}

describe("stripe rules", () => {
  it("includes the lower boundary of every hue and wraps red", () => {
    for (const [index, start] of [345, 15, 45, 75, 165, 255, 285].entries()) {
      expect(stripeIndex(start)).toBe(index);
      expect(stripeIndex(start - 0.001)).toBe((index + 6) % 7);
    }
    expect(stripeIndex(0)).toBe(0);
    expect(stripeIndex(359)).toBe(0);
  });
  it("classifies all stripes and negative red sectors", () => {
    expect(rainbow.map(classify)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(classify("#ff0020")).toBe(0);
  });
  it("checks saturation on both sides of 50% lightness", () => {
    expect(classify("#414123")).toBe(2);
    expect(classify("#404024")).toMatch(/muted/);
    expect(classify("#dcdcbe")).toBe(2);
    expect(classify("#dbdbbf")).toMatch(/muted/);
    expect(classify("#888888")).toMatch(/muted/);
  });
  it("checks colors on either side of both lightness cutoffs", () => {
    expect(classify("#4c0000")).toMatch(/dark/);
    expect(classify("#4d0000")).toBe(0);
    expect(classify("#ffb2b2")).toBe(0);
    expect(classify("#ffb3b3")).toMatch(/light/);
  });
});

describe("hunt", () => {
  it("starts empty and ignores rolls before starting or while paused", () => {
    const idle = freshHunt();
    expect(roll(idle, rainbow[0])).toBe(idle);
    const start = reduceHunt(idle, { type: "open" });
    expect(start.rolls).toBe(0);
    const first = roll(start, rainbow[0]);
    const paused = reduceHunt(first, { type: "exit" });
    expect(roll(paused, rainbow[1])).toBe(paused);
    expect(paused.lastRoll).toBe(rainbow[0]);
    expect(reduceHunt(paused, { type: "open" })).toMatchObject({
      colors: first.colors,
      rolls: 1,
      active: true,
    });
  });
  it("counts misses and duplicates but keeps the original color", () => {
    const first = roll(freshHunt(true), "#ff0000");
    const duplicate = roll(first, "#cc0000");
    expect(duplicate.lastRoll).toBe("#cc0000");
    expect(duplicate.feedback).toMatch(/Already collected Red/);
    const miss = roll(duplicate, "#aaaaaa");
    expect(miss.lastRoll).toBe("#aaaaaa");
    expect(miss.rolls).toBe(3);
    expect(miss.colors.filter(Boolean)).toEqual(["#ff0000"]);
    expect(miss.feedback).toMatch(/muted/);
  });
  it("locks the result and tracks only strictly better scores", () => {
    const finish = rainbow.reduce(roll, roll(freshHunt(true), "#000000"));
    expect(finish).toMatchObject({ best: 8, rolls: 8, record: true });
    expect(roll(finish, "#ffffff")).toBe(finish);
    const restart = reduceHunt(finish, { type: "restart" });
    expect(restart).toEqual(freshHunt(true, 8));
    const better = rainbow.reduce(roll, restart);
    expect(better).toMatchObject({ best: 7, record: true });
    expect(reduceHunt(better, { type: "exit" })).toEqual(freshHunt(false, 7));
    expect(rainbow.reduce(roll, freshHunt(true, 7)).record).toBe(false);
    expect(rainbow.reduce(roll, roll(freshHunt(true, 7), "#000000"))).toMatchObject({
      record: false,
      best: 7,
    });
  });
  it("clears an unfinished hunt on restart", () => {
    expect(reduceHunt(roll(freshHunt(true, 12), "#ff0000"), { type: "restart" })).toEqual(
      freshHunt(true, 12),
    );
  });
});

describe("storage", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });
  it("restores paused, active and completed hunts without replaying effects", () => {
    let saved = "";
    vi.stubGlobal("localStorage", {
      setItem: (_: string, value: string) => {
        saved = value;
      },
      getItem: () => saved,
    });
    const first = roll(freshHunt(true), rainbow[0]);
    for (const hunt of [
      first,
      reduceHunt(first, { type: "exit" }),
      rainbow.reduce(roll, freshHunt(true)),
    ]) {
      saveHunt(hunt);
      const { active, best, rolls, colors, lastRoll } = hunt;
      expect(restoreHunt()).toEqual({ active, best, rolls, colors, lastRoll });
    }
  });
  it("discards malformed or inconsistent saves", () => {
    const valid = rainbow.reduce(roll, freshHunt(true));
    for (const data of [
      "{",
      null,
      ...[
        { rolls: -1 },
        { rolls: 6 },
        { colors: [] },
        { best: 8 },
        { colors: rainbow.slice().reverse() },
        { colors: Array(7).fill("#aaaaaa") },
      ].map((patch) => JSON.stringify({ ...valid, ...patch })),
    ]) {
      vi.stubGlobal("localStorage", { getItem: () => data });
      expect(restoreHunt()).toEqual(freshHunt());
    }
  });
  it("keeps working when storage throws", () => {
    function fail() {
      throw new Error("blocked");
    }
    vi.stubGlobal("localStorage", { getItem: fail, setItem: fail });
    expect(restoreHunt()).toEqual(freshHunt());
    expect(() => saveHunt(freshHunt())).not.toThrow();
  });
});
