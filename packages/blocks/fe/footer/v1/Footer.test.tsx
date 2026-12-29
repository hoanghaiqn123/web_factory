// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import Footer from "./Footer";

afterEach(cleanup);

it("shows the text, with links when there are any", () => {
  const { rerender } = render(<Footer text="© Sớm Mai" />);
  expect(screen.getByText("© Sớm Mai")).toBeTruthy();
  expect(screen.queryByRole("link")).toBeNull();
  rerender(<Footer text="© Sớm Mai" links={[{ label: "Liên hệ", href: "/contact" }]} />);
  expect(screen.getByRole("link", { name: "Liên hệ" }).getAttribute("href")).toBe("/contact");
});
