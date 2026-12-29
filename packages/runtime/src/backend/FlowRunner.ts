import type { Connection, Delivery } from "../Flow";
import type { IFlowRunner } from "./IFlowRunner";

/** A blueprint may connect backend blocks in a circle, which would never end without a limit. */
const MAX_STEPS = 100;

type PortMethod = (data: unknown) => Promise<Record<string, unknown>>;

export class FlowRunner implements IFlowRunner {
  constructor(
    private readonly blocks: ReadonlyMap<string, object>,
    private readonly connections: readonly Connection[],
  ) {}

  async run(from: string, data: unknown): Promise<Delivery[]> {
    const results: Delivery[] = [];
    const queue = this.deliver(from, data);
    let steps = 0;

    for (let next = queue.shift(); next; next = queue.shift()) {
      const [id = "", port = ""] = next.to.split(".");
      const block = this.blocks.get(id);
      if (!block) {
        results.push(next);
        continue;
      }
      if (++steps > MAX_STEPS) throw new Error(`The flow from "${from}" does not end.`);

      const outputs = await this.callPort(block, port, next);
      for (const [name, output] of Object.entries(outputs)) queue.push(...this.deliver(`${id}.${name}`, output));
    }
    return results;
  }

  private deliver(from: string, data: unknown): Delivery[] {
    return this.connections.filter((connection) => connection.from === from).map(({ to }) => ({ to, data }));
  }

  private async callPort(block: object, port: string, { to, data }: Delivery): Promise<Record<string, unknown>> {
    const method = (block as Record<string, unknown>)[port];
    if (typeof method !== "function") throw new Error(`"${to}" has no method for its port.`);
    try {
      return await (method as PortMethod).call(block, data);
    } catch (error) {
      throw new Error(`"${to}" failed: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
    }
  }
}
