// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import DataTable from "./DataTable";

const PROPS = { columns: [{ name: "guest", label: "Khách" }], empty: "Chưa có", failure: "Không tải được" };

afterEach(cleanup);

it("asks for the rows once and shows what arrives", () => {
  const onLoad = vi.fn(() => Promise.resolve());
  const { rerender } = render(<DataTable {...PROPS} onLoad={onLoad} />);
  rerender(<DataTable {...PROPS} onLoad={onLoad} data={{ rows: [{ guest: "An" }, { guest: null }] }} />);
  expect(onLoad).toHaveBeenCalledExactlyOnceWith({});
  expect(screen.getByRole("columnheader", { name: "Khách" })).toBeTruthy();
  expect(screen.getAllByRole("cell").map((cell) => cell.textContent)).toEqual(["An", ""]);
});

it("says when there are no rows or loading fails", async () => {
  const { unmount } = render(<DataTable {...PROPS} data={{ rows: [] }} />);
  expect(screen.getByText("Chưa có")).toBeTruthy();
  unmount();
  render(<DataTable {...PROPS} onLoad={() => Promise.reject(new Error("offline"))} />);
  expect(await screen.findByText("Không tải được")).toBeTruthy();
});
