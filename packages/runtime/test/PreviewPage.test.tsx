// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { PreviewData } from "../src";
import { PreviewPage } from "../src/frontend/PreviewPage";

type ButtonProps = { label?: string; text?: string; onClick?: (data: string) => Promise<void> };
const COMPONENTS: Record<string, (props: ButtonProps) => React.ReactNode> = {
  button: ({ label, onClick }) => <button onClick={() => void onClick?.("hello").catch(() => undefined)}>{label}</button>,
  text: ({ text = "empty" }) => <p>{text}</p>,
  broken: () => {
    throw new Error("boom");
  },
};
const block = (id: string, name: string, props = {}, outPorts: string[] = []) => ({ id, use: name, props, outPorts });
const DATA: PreviewData = {
  language: "en",
  blocks: [block("send", "button", { label: "Send" }, ["click"]), block("near", "text"), block("far", "text")],
  links: [{ from: "send.click", to: "near.text" }],
  serverPorts: ["send.click"],
};
const loadBlock = async (use: string) => ({ default: COMPONENTS[use] as React.ComponentType<Record<string, unknown>> });

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it("sends data to linked blocks and to the server, and shows what comes back", async () => {
  const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ deliveries: [{ to: "far.text", data: "saved" }] }));
  render(<PreviewPage data={DATA} flowUrl="/flows" loadBlock={loadBlock} />);
  fireEvent.click(await screen.findByText("Send"));
  expect(await screen.findByText("saved")).toBeTruthy();
  expect(screen.getByText("hello")).toBeTruthy();
  expect(fetch).toHaveBeenCalledExactlyOnceWith("/flows", { method: "POST", body: '{"from":"send.click","data":"hello"}' });
});

it("keeps the other blocks when one breaks", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  render(<PreviewPage data={{ ...DATA, blocks: [block("bad", "broken"), block("near", "text")] }} flowUrl="/flows" loadBlock={loadBlock} />);
  expect(await screen.findByText("boom")).toBeTruthy();
  expect(await screen.findByText("empty")).toBeTruthy();
});
