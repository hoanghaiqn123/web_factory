import type { Delivery } from "../Flow";

export interface IFlowRunner {
  /** Sends data out of an FE port and follows it through the backend blocks. Returns what reaches FE blocks. */
  run(from: string, data: unknown): Promise<Delivery[]>;
}
