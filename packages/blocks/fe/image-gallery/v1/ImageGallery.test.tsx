// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import ImageGallery from "./ImageGallery";

afterEach(cleanup);

it("shows every image with its description", () => {
  render(<ImageGallery images={[{ src: "https://example.com/a.jpg", alt: "Quầy bar" }]} />);
  expect(screen.getByRole("img", { name: "Quầy bar" }).getAttribute("src")).toBe("https://example.com/a.jpg");
});
