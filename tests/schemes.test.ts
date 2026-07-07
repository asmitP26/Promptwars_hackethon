import { test, expect } from "vitest";
import {
  getFallbackSchemes,
  createSchemePrompt,
  type CitizenProfile,
} from "@/lib/schemes";

const farmer: CitizenProfile = {
  ageGroup: "26–40",
  state: "Punjab",
  areaType: "Rural",
  occupation: "Farmer",
  income: "₹1 lakh – ₹3 lakh",
  category: "General",
  conditions: ["Farmer family", "BPL / low-income household"],
};

test("getFallbackSchemes always returns between 3 and 6 schemes", () => {
  const schemes = getFallbackSchemes(farmer);
  expect(schemes.length).toBeGreaterThanOrEqual(3);
  expect(schemes.length).toBeLessThanOrEqual(6);
});

test("farmer profile suggests PM Kisan", () => {
  const ids = getFallbackSchemes(farmer).map((s) => s.id);
  expect(ids).toContain("pm-kisan");
});

test("createSchemePrompt includes profile + official portal instruction", () => {
  const prompt = createSchemePrompt(farmer);
  expect(prompt).toMatch(/Farmer/);
  expect(prompt).toMatch(/Punjab/);
  expect(prompt).toMatch(/OFFICIAL government portal/i);
});
