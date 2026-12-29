import { describe, expect, it, vi } from "vitest";
import { createFlowRunner, createSchema } from "../src/backend";
import type { BlockClasses } from "../src/backend/container";
import type { BackendPlan } from "../src";

class Adder {
  constructor(private readonly props: { amount: number }) {}
  async input(value: number) {
    return { sum: value + this.props.amount };
  }
}
class Failing {
  static createSchema = () => ["CREATE a", "CREATE b"];
  async input() {
    throw new Error("no such table");
  }
}
const CLASSES: BlockClasses = { "be.add@1": Adder, "be.fail@1": Failing };
const add = (id: string, amount: number) => ({ id, use: "be.add@1", props: { amount } });
const db = { query: vi.fn(async () => []) };
const run = (plan: BackendPlan) => createFlowRunner(plan, CLASSES, db).run("form.submit", 1);

describe("FlowRunner", () => {
  it("follows data through several blocks and returns what reaches FE blocks", async () => {
    const connections = [
      { from: "form.submit", to: "one.input" },
      { from: "one.sum", to: "two.input" },
      { from: "one.sum", to: "form.partial" },
      { from: "two.sum", to: "form.total" },
    ];
    expect(await run({ blocks: [add("one", 1), add("two", 10)], connections })).toEqual([
      { to: "form.partial", data: 2 },
      { to: "form.total", data: 12 },
    ]);
  });

  it("stops a flow that goes in a circle", async () => {
    const connections = [{ from: "form.submit", to: "one.input" }, { from: "one.sum", to: "one.input" }];
    await expect(run({ blocks: [add("one", 1)], connections })).rejects.toThrow("does not end");
  });

  it("names the block that failed", async () => {
    const blocks = [{ id: "save", use: "be.fail@1", props: {} }];
    await expect(run({ blocks, connections: [{ from: "form.submit", to: "save.input" }] })).rejects.toThrow(
      '"save.input" failed: no such table',
    );
  });

  it("names a port that the block does not implement and code that is missing", async () => {
    const connections = [{ from: "form.submit", to: "one.other" }];
    await expect(run({ blocks: [add("one", 1)], connections })).rejects.toThrow('"one.other" has no method');
    expect(() => createFlowRunner({ blocks: [{ id: "x", use: "be.x@1", props: {} }], connections }, CLASSES, db)).toThrow(
      'The code of "be.x@1" is missing',
    );
  });
});

it("creates the tables of every block", async () => {
  await createSchema({ blocks: [add("one", 1), { id: "save", use: "be.fail@1", props: {} }], connections: [] }, CLASSES, db);
  expect(db.query.mock.calls).toEqual([["CREATE a"], ["CREATE b"]]);
});
