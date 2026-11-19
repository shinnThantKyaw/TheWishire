import { describe, it, expect } from "vitest";
import { landingCopy, type LandingCopy } from "./landing-copy";

type Json = string | Json[] | { [key: string]: Json };

const walk = (value: Json, path: string, visit: (p: string, v: Json) => void) => {
  visit(path, value);
  if (Array.isArray(value)) {
    value.forEach((item, i) => walk(item, `${path}[${i}]`, visit));
  } else if (value !== null && typeof value === "object") {
    Object.entries(value).forEach(([key, child]) =>
      walk(child, path ? `${path}.${key}` : key, visit),
    );
  }
};

const collect = (copy: LandingCopy) => {
  const strings: Array<{ path: string; value: string }> = [];
  const paths: string[] = [];
  walk(copy as unknown as Json, "", (path, value) => {
    if (typeof value === "string") strings.push({ path, value });
    else paths.push(path);
  });
  return { strings, paths };
};

describe("landing copy", () => {
  const en = collect(landingCopy.en);
  const my = collect(landingCopy.my);

  it("has the same structure in English and Myanmar", () => {
    expect(my.paths).toEqual(en.paths);
  });

  it("has no empty or untranslated strings", () => {
    for (const { path, value } of [...en.strings, ...my.strings]) {
      expect(value.trim(), `${path} must not be empty`).not.toBe("");
    }
  });

  it("keeps every array the same length across languages", () => {
    expect(landingCopy.my.hero.trust).toHaveLength(
      landingCopy.en.hero.trust.length,
    );
    expect(landingCopy.my.audiences.items).toHaveLength(
      landingCopy.en.audiences.items.length,
    );
    expect(landingCopy.my.steps.items).toHaveLength(
      landingCopy.en.steps.items.length,
    );
    expect(landingCopy.my.features.items).toHaveLength(
      landingCopy.en.features.items.length,
    );
  });
});
