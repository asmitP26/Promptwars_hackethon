import { test, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import SourceBadge from "@/components/SourceBadge";
import PriorityBadge from "@/components/PriorityBadge";

// Component render tests for reusable UI badges.
test("SourceBadge shows the correct label for each source", () => {
  const { rerender } = render(<SourceBadge source="gemini" />);
  expect(screen.getByText("Gemini AI")).toBeInTheDocument();

  rerender(<SourceBadge source="azure" />);
  expect(screen.getByText("Azure AI")).toBeInTheDocument();

  rerender(<SourceBadge source="faq" />);
  expect(screen.getByText("FAQ Answer")).toBeInTheDocument();

  rerender(<SourceBadge source="cooldown" />);
  expect(screen.getByText("Cooldown Safe Mode")).toBeInTheDocument();
});

test("PriorityBadge renders the priority label", () => {
  render(<PriorityBadge priority="Critical" />);
  expect(screen.getByText(/Critical Priority/i)).toBeInTheDocument();
});
