import { describe, expect, it } from "vitest";
import { toRows } from "./rows.mjs";

const items = (count) => Array.from({ length: count }, (_, i) => i);
const rowLengths = (count, maxCols) =>
  toRows(items(count), maxCols).rows.map((row) => row.length);

describe("toRows", () => {
  it("keeps a single row when items fit", () => {
    expect(rowLengths(4, 4)).toEqual([4]);
  });

  it("balances rows instead of leaving a lonely item", () => {
    expect(rowLengths(7, 6)).toEqual([4, 3]);
    expect(rowLengths(9, 4)).toEqual([3, 3, 3]);
  });

  it("keeps every item in order", () => {
    expect(toRows(items(7), 4).rows.flat()).toEqual(items(7));
  });

  it("returns no row for no item", () => {
    expect(toRows([], 4).rows).toEqual([]);
  });
});
