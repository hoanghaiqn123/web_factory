// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import InfoList from "./InfoList";

afterEach(cleanup);

it("shows labels with values, as a link when there is one", () => {
  render(<InfoList items={[{ label: "Thứ hai", value: "7:00–21:00" }, { label: "Điện thoại", value: "0900", href: "tel:0900" }]} />);
  expect(screen.getByText("Thứ hai")).toBeTruthy();
  expect(screen.getByText("7:00–21:00").closest("a")).toBeNull();
  expect(screen.getByRole("link", { name: "0900" }).getAttribute("href")).toBe("tel:0900");
});
