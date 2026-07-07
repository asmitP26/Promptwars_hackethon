import { test, expect } from "vitest";
import {
  isValidPincode,
  getStateSuggestions,
  getCitySuggestions,
} from "@/lib/locations";

test("isValidPincode accepts a valid 6-digit pincode", () => {
  expect(isValidPincode("560001")).toBe(true);
  expect(isValidPincode(" 110001 ")).toBe(true);
});

test("isValidPincode rejects invalid pincodes", () => {
  expect(isValidPincode("012345")).toBe(false); // cannot start with 0
  expect(isValidPincode("12345")).toBe(false); // too short
  expect(isValidPincode("1234567")).toBe(false); // too long
  expect(isValidPincode("abcdef")).toBe(false);
});

test("suggestion lists are non-empty", () => {
  expect(getStateSuggestions()).toContain("Karnataka");
  expect(getCitySuggestions().length).toBeGreaterThan(0);
});
