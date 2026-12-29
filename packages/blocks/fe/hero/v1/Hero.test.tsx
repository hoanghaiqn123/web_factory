// @vitest-environment happy-dom
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import Hero from "./Hero";

it("shows the title, and the subtitle only when it is set", () => {
  const { container, rerender } = render(<Hero title="Cà phê" align="center" />);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Cà phê");
  expect(container.textContent).toBe("Cà phê");

  rerender(<Hero title="Cà phê" subtitle="Mở cửa từ 6 giờ" align="start" />);
  expect(screen.getByText("Mở cửa từ 6 giờ")).toBeTruthy();
});
