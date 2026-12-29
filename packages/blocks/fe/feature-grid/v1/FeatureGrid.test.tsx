// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import FeatureGrid from "./FeatureGrid";

afterEach(cleanup);

it("shows every item, and the title only when it is set", () => {
  const items = [{ title: "Rang mộc", text: "Mỗi sáng" }, { title: "Giao nhanh", text: "30 phút" }];
  const { rerender } = render(<FeatureGrid items={items} />);
  expect(screen.getAllByRole("heading").map((heading) => heading.textContent)).toEqual(["Rang mộc", "Giao nhanh"]);
  expect(screen.getByText("30 phút")).toBeTruthy();
  rerender(<FeatureGrid title="Dịch vụ" items={items} />);
  expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Dịch vụ");
});
