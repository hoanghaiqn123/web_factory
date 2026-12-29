// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import NavBar from "./NavBar";

afterEach(cleanup);

it("shows the name and the links", () => {
  render(<NavBar name="Sớm Mai" links={[{ label: "Thực đơn", href: "/menu" }]} />);
  expect(screen.getByRole("navigation").textContent).toContain("Sớm Mai");
  expect(screen.getByRole("link", { name: "Thực đơn" }).getAttribute("href")).toBe("/menu");
});
