// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import Faq from "./Faq";

afterEach(cleanup);

it("opens an answer", () => {
  render(<Faq items={[{ question: "Có chỗ đậu xe không?", answer: "Có, miễn phí." }]} />);
  const question = screen.getByRole("button", { name: "Có chỗ đậu xe không?" });
  expect(question.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(question);
  expect(question.getAttribute("aria-expanded")).toBe("true");
  expect(screen.getByText("Có, miễn phí.")).toBeTruthy();
});
