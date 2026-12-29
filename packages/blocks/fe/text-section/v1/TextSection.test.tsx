// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import TextSection from "./TextSection";

afterEach(cleanup);

it("splits the text into paragraphs", () => {
  const { container } = render(<TextSection title="Câu chuyện" text={"Một\n\nHai"} />);
  expect([...container.querySelectorAll("p")].map((p) => p.textContent)).toEqual(["Một", "Hai"]);
  expect(screen.queryByRole("link")).toBeNull();
});

it("shows the button when it has a link", () => {
  render(<TextSection title="Đặt bàn" text="Gọi ngay" button="Gọi" href="tel:0900" />);
  expect(screen.getByRole("link", { name: "Gọi" }).getAttribute("href")).toBe("tel:0900");
});
