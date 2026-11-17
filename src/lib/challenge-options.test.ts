import { describe, it, expect } from "vitest";
import { removeOptionAt } from "./challenge-options";

describe("removeOptionAt", () => {
  it("shifts correctIndex down when removing an option before it", () => {
    // Correct answer is B (index 1); remove A → B becomes index 0
    expect(removeOptionAt(["A", "B", "C"], 1, 0)).toEqual({
      options: ["B", "C"],
      correctIndex: 0,
    });
  });

  it("keeps correctIndex when removing an option after it", () => {
    expect(removeOptionAt(["A", "B", "C"], 1, 2)).toEqual({
      options: ["A", "B"],
      correctIndex: 1,
    });
  });

  it("clamps to the last option when removing the correct one", () => {
    expect(removeOptionAt(["A", "B", "C"], 2, 2)).toEqual({
      options: ["A", "B"],
      correctIndex: 1,
    });
  });

  it("keeps a lone removal valid for a two-option question", () => {
    // Correct is option 0; remove option 1 → correct stays 0
    expect(removeOptionAt(["A", "B"], 0, 1)).toEqual({
      options: ["A"],
      correctIndex: 0,
    });
  });
});
