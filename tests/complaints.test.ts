import { test, expect } from "vitest";
import {
  generateComplaintId,
  inferDepartment,
  inferPriority,
  getNextComplaintStatus,
} from "@/lib/complaints";

test("generateComplaintId matches SB-YYYYMMDD-XXXX", () => {
  expect(generateComplaintId()).toMatch(/^SB-\d{8}-\d{4}$/);
});

test("inferDepartment maps known + unknown categories", () => {
  expect(inferDepartment("Garbage Collection")).toBe(
    "Municipal Corporation / Sanitation Department",
  );
  expect(inferDepartment("Unknown")).toBe("Local Municipal Office");
});

test("inferPriority: Emergency -> Critical", () => {
  expect(inferPriority("Road Damage", "Emergency", "")).toBe("Critical");
});

test("inferPriority: Safety Concern + High -> Critical", () => {
  expect(inferPriority("Safety Concern", "High", "")).toBe("Critical");
});

test("inferPriority: Water Supply near school -> at least High", () => {
  expect(inferPriority("Water Supply", "Low", "leak near a school")).toBe("High");
});

test("getNextComplaintStatus progression + terminal", () => {
  expect(getNextComplaintStatus("Submitted")).toBe("Under Review");
  expect(getNextComplaintStatus("Under Review")).toBe("Forwarded");
  expect(getNextComplaintStatus("Forwarded")).toBe("Resolved");
  expect(getNextComplaintStatus("Resolved")).toBe("Resolved");
});
