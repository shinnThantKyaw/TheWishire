import { describe, it, expect } from "vitest";
import {
  getAllTemplates,
  getTemplate,
  getTemplatesByOccasion,
} from "./registry";
import { occasions } from "@/config/occasions";

describe("Template Registry", () => {
  const activeOccasions = occasions.filter((o) => o.available).map((o) => o.id);

  it("registers at least 14 templates", () => {
    const all = getAllTemplates();
    expect(all.length).toBeGreaterThanOrEqual(14);
  });

  it("provides at least 2 templates for every active occasion", () => {
    for (const occasionId of activeOccasions) {
      const occasionTemplates = getTemplatesByOccasion(occasionId);
      expect(
        occasionTemplates.length,
        `Expected at least 2 templates for occasion '${occasionId}', found ${occasionTemplates.length}`,
      ).toBeGreaterThanOrEqual(2);
    }
  });

  it("ensures every template has complete theme colors, fonts, and stages", () => {
    const all = getAllTemplates();
    for (const template of all) {
      expect(template.id).toBeTruthy();
      expect(template.name).toBeTruthy();
      expect(template.description).toBeTruthy();
      expect(template.occasion).toBeTruthy();
      expect(template.theme).toBeDefined();
      expect(template.theme.colors.primary).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(template.theme.colors.secondary).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(template.theme.colors.accent).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(template.theme.colors.background).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(template.theme.colors.foreground).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(template.theme.fonts.heading).toBeTruthy();
      expect(template.theme.fonts.body).toBeTruthy();
      expect(template.stages.length).toBeGreaterThanOrEqual(10);
    }
  });

  it("retrieves template by id correctly", () => {
    const classic = getTemplate("birthday-classic");
    expect(classic).toBeDefined();
    expect(classic?.id).toBe("birthday-classic");

    const golden = getTemplate("anniversary-golden");
    expect(golden).toBeDefined();
    expect(golden?.occasion).toBe("anniversary");

    const splash = getTemplate("thingyan-splash-festival");
    expect(splash).toBeDefined();
    expect(splash?.occasion).toBe("thingyan");
  });
});
