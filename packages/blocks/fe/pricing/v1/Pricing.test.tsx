// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import Pricing from "./Pricing";

afterEach(cleanup);

it("shows the plans with what they include", () => {
  render(<Pricing plans={[{ name: "Tháng", price: "500.000đ", includes: ["8 buổi"], button: "Đăng ký", href: "#form" }, { name: "Lẻ", price: "80.000đ" }]} />);
  expect(screen.getByText("500.000đ")).toBeTruthy();
  expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual(["8 buổi"]);
  expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(["#form"]);
});
