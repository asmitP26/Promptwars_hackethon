import { test, expect } from "vitest";
import { buildCivicPrompt } from "@/lib/aiPrompt";

test("prompt enforces the selected native language (Hindi)", () => {
  const prompt = buildCivicPrompt(
    "How do I get a passport?",
    "Hindi",
    "service",
  );
  expect(prompt).toMatch(/Reply ONLY in Hindi/);
  expect(prompt).toMatch(/must be written ONLY in Hindi/);
});

test("prompt includes the citizen question and the six sections", () => {
  const prompt = buildCivicPrompt("test question", "English", "general");
  expect(prompt).toMatch(/Citizen question: test question/);
  expect(prompt).toMatch(/1\. Short answer/);
  expect(prompt).toMatch(/6\. Citizen tip/);
});
