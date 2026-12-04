import { describe, it, expect } from "vitest";
import { normalizeWeights, rebalanceWeights } from "./weight-distribution";

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

describe("normalizeWeights", () => {
  it("keeps an already-balanced list untouched", () => {
    expect(normalizeWeights([30, 30, 40])).toEqual([30, 30, 40]);
  });

  it("scales arbitrary weights to exactly 100", () => {
    const result = normalizeWeights([1, 1, 1]);
    expect(sum(result)).toBe(100);
    expect(result.every((w) => w >= 1)).toBe(true);
  });

  it("never drops an item below 1 even when its share is tiny", () => {
    const result = normalizeWeights([100, 1, 1, 1, 1, 1, 1, 1]);
    expect(sum(result)).toBe(100);
    expect(result.every((w) => w >= 1)).toBe(true);
  });

  it("collapses a lone weight to 100", () => {
    expect(normalizeWeights([7])).toEqual([100]);
  });

  it("treats invalid or non-positive weights as 1", () => {
    const result = normalizeWeights([0, -5, Number.NaN]);
    expect(sum(result)).toBe(100);
    expect(result.every((w) => w >= 1)).toBe(true);
  });
});

describe("rebalanceWeights", () => {
  it("sets the edited weight and keeps the total at 100", () => {
    const result = rebalanceWeights([30, 30, 40], 0, 20);
    expect(result[0]).toBe(20);
    expect(sum(result)).toBe(100);
  });

  it("redistributes the remaining percentage proportionally", () => {
    const result = rebalanceWeights([30, 30, 40], 2, 50);
    expect(result[2]).toBe(50);
    // Remaining 50 split 30:30 → 25 each
    expect(result[0]).toBe(25);
    expect(result[1]).toBe(25);
    expect(sum(result)).toBe(100);
  });

  it("clamps an edit so every other item keeps at least 1", () => {
    const result = rebalanceWeights([30, 30, 40], 0, 100);
    expect(result[0]).toBe(98); // 100 - (3 - 1)
    expect(result.slice(1).every((w) => w >= 1)).toBe(true);
    expect(sum(result)).toBe(100);
  });

  it("clamps the minimum to 1", () => {
    const result = rebalanceWeights([30, 30, 40], 0, 0);
    expect(result[0]).toBe(1);
    expect(sum(result)).toBe(100);
  });

  it("always returns 100 for a single item", () => {
    expect(rebalanceWeights([42], 0, 7)).toEqual([100]);
  });

  it("keeps the total at 100 for many items with awkward splits", () => {
    const result = rebalanceWeights([22, 18, 18, 14, 10, 8, 6, 4], 3, 7);
    expect(result[3]).toBe(7);
    expect(sum(result)).toBe(100);
    expect(result.every((w) => w >= 1)).toBe(true);
  });
});
