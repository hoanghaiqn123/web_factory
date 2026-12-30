// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Form from "./Form";

const PROPS = {
  fields: [
    { name: "full_name", label: "Họ tên", type: "text" as const, required: true },
    { name: "note", label: "Ghi chú", type: "multiline" as const, required: false },
  ],
  button: "Gửi",
  success: "Cảm ơn",
  failure: "Có lỗi",
};

function submit() {
  fireEvent.change(screen.getByLabelText(/Họ tên/), { target: { value: "An" } });
  const form = document.querySelector("form");
  if (form) fireEvent.submit(form);
}

afterEach(cleanup);

it("sends every field by name, also the empty ones", async () => {
  const onSubmit = vi.fn(() => Promise.resolve());
  render(<Form {...PROPS} onSubmit={onSubmit} />);
  submit();
  await waitFor(() => expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ full_name: "An", note: "" }));
});

it("offers a date field", () => {
  render(<Form {...PROPS} fields={[{ name: "day", label: "Ngày hẹn", type: "date", required: true }]} />);
  expect(screen.getByLabelText(/Ngày hẹn/)).toBeTruthy();
});

it("shows the result that arrives on the status port", () => {
  const { rerender } = render(<Form {...PROPS} status={{ ok: true }} />);
  expect(screen.getByText("Cảm ơn")).toBeTruthy();
  rerender(<Form {...PROPS} status={{ ok: false }} />);
  expect(screen.getByText("Có lỗi")).toBeTruthy();
});

it("shows the failure when sending throws", async () => {
  render(<Form {...PROPS} onSubmit={() => Promise.reject(new Error("offline"))} />);
  submit();
  expect(await screen.findByText("Có lỗi")).toBeTruthy();
});
