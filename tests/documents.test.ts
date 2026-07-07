import { test, expect } from "vitest";
import {
  getAllServices,
  getDocumentRequirements,
  checkDocumentReadiness,
} from "@/lib/documents";

test("getAllServices returns a non-empty list", () => {
  const services = getAllServices();
  expect(services.length).toBeGreaterThanOrEqual(12);
  expect(services).toContain("Passport");
});

test("getDocumentRequirements returns null for unknown service", () => {
  expect(getDocumentRequirements("Not A Service")).toBeNull();
});

test("readiness is 100 when all required docs selected", () => {
  const req = getDocumentRequirements("Passport");
  expect(req).not.toBeNull();
  const result = checkDocumentReadiness("Passport", req!.requiredDocuments);
  expect(result.readinessScore).toBe(100);
  expect(result.missingDocuments.length).toBe(0);
  expect(result.summary).toMatch(/almost ready/i);
});

test("readiness is 0 when nothing selected", () => {
  const result = checkDocumentReadiness("Passport", []);
  expect(result.readinessScore).toBe(0);
  expect(result.summary).toMatch(/collect more/i);
});
