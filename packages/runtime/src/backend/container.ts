import type { BackendBlockClass, IDatabase } from "@web-factory/blocks/contracts";
import type { BackendPlan } from "../Flow";
import { FlowRunner } from "./FlowRunner";
import type { IFlowRunner } from "./IFlowRunner";

/** Block classes by block id, such as "be.db-insert@1". */
export type BlockClasses = Record<string, BackendBlockClass>;

/** The only place that creates blocks. */
export function createFlowRunner(plan: BackendPlan, classes: BlockClasses, db: IDatabase): IFlowRunner {
  const blocks = plan.blocks.map(({ id, use, props }) => {
    const Block = findClass(classes, use);
    return [id, new Block(props as never, { db })] as const;
  });
  return new FlowRunner(new Map(blocks), plan.connections);
}

export async function createSchema(plan: BackendPlan, classes: BlockClasses, db: IDatabase): Promise<void> {
  for (const { use, props } of plan.blocks) {
    for (const sql of findClass(classes, use).createSchema?.(props as never) ?? []) await db.query(sql);
  }
}

function findClass(classes: BlockClasses, use: string): BackendBlockClass {
  const Block = classes[use];
  if (!Block) throw new Error(`The code of "${use}" is missing.`);
  return Block;
}
