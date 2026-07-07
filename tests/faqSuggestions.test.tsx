import { test, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import FAQSuggestions from "@/components/FAQSuggestions";

// Behavior test: clicking a suggestion chip calls onSelect with its text.
test("clicking a FAQ chip fires onSelect with the question", async () => {
  const onSelect = vi.fn();
  const user = userEvent.setup();

  render(<FAQSuggestions onSelect={onSelect} />);

  const chip = screen.getByRole("button", {
    name: /how do i get a birth certificate\?/i,
  });
  await user.click(chip);

  expect(onSelect).toHaveBeenCalledTimes(1);
  expect(onSelect).toHaveBeenCalledWith("How do I get a birth certificate?");
});

test("disabled chips do not fire onSelect", async () => {
  const onSelect = vi.fn();
  const user = userEvent.setup();

  render(<FAQSuggestions onSelect={onSelect} disabled />);

  const [firstChip] = screen.getAllByRole("button");
  await user.click(firstChip);

  expect(onSelect).not.toHaveBeenCalled();
});
