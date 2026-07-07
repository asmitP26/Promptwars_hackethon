import { test, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Hero from "@/components/Hero";

// Smoke/render test for the landing page's main hero section.
test("Hero renders the Smart Bharat title and CTAs", () => {
  render(<Hero />);
  expect(
    screen.getByRole("heading", { name: /smart bharat/i }),
  ).toBeInTheDocument();
  expect(screen.getByText(/AI-Powered Civic Companion/i)).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /ask civic ai/i })).toBeInTheDocument();
});
