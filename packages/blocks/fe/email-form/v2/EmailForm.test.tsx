// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import EmailForm from "./EmailForm";

const PROPS = { label: "Email", button: "Send", success: "Thanks", failure: "Failed" };

function submit(email: string) {
  fireEvent.change(screen.getByLabelText(/Email/), { target: { value: email } });
  const form = document.querySelector("form");
  if (form) fireEvent.submit(form);
}

afterEach(cleanup);

it("sends the email through the submit port", async () => {
  const onSubmit = vi.fn(() => Promise.resolve());
  render(<EmailForm {...PROPS} onSubmit={onSubmit} />);
  submit("a@example.com");
  await waitFor(() => expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ email: "a@example.com" }));
});

it("shows the result that arrives on the status port", () => {
  const { rerender } = render(<EmailForm {...PROPS} />);
  expect(screen.queryByText(/Thanks|Failed/)).toBeNull();
  rerender(<EmailForm {...PROPS} status={{ ok: true }} />);
  expect(screen.getByText("Thanks")).toBeTruthy();
  rerender(<EmailForm {...PROPS} status={{ ok: false }} />);
  expect(screen.getByText("Failed")).toBeTruthy();
});

it("shows the failure when sending throws", async () => {
  render(<EmailForm {...PROPS} status={{ ok: true }} onSubmit={() => Promise.reject(new Error("offline"))} />);
  submit("a@example.com");
  expect(await screen.findByText("Failed")).toBeTruthy();
});
