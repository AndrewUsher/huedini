import { decode } from "./favoriteStorage";
import { it, expect } from "vitest";
it("round trips backups in order and rejects invalid imports atomically", () => {
  const colors = ["#ffffff", "#000000"];
  expect(decode(JSON.stringify(colors), true)).toEqual(colors);
  expect(decode('["fff","#FFFFFF"]', true)).toEqual(["#ffffff"]);
  for (const raw of ["{", "{}", '["fff",null]', '["fff","oops"]'])
    expect(decode(raw, true)).toBeNull();
});
