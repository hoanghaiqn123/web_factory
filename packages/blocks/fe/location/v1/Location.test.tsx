// @vitest-environment happy-dom
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import Location from "./Location";

it("opens the address in Google Maps", () => {
  render(<Location address="5 Lê Lợi, Huế" button="Xem bản đồ" />);
  const url = new URL(screen.getByRole("link", { name: /Xem bản đồ/ }).getAttribute("href") ?? "");
  expect(url.host).toBe("www.google.com");
  expect(url.searchParams.get("query")).toBe("5 Lê Lợi, Huế");
});
