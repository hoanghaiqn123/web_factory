import type { BackendPlan } from "@web-factory/runtime";
import type { Project } from "../models/Library";
import { isFrontend, resolveBlock } from "./ProjectBlocks";

/** Keeps only what the backend needs, so that changing the page does not start a new Dynamic Worker. */
export function createBackendPlan(project: Project): BackendPlan {
  const { blocks, connections } = project.blueprint;
  return {
    blocks: blocks
      .filter(({ id }) => !isFrontend(project, id))
      .map(({ id, use }) => ({ id, use, props: resolveBlock(project, id).props })),
    connections: connections.filter(({ from, to }) => !isFrontend(project, from) || !isFrontend(project, to)),
  };
}

/** Writes the main module of a project's Dynamic Worker. */
export function createMainModule(plan: BackendPlan, runtimeModule: string, blockModules: ReadonlyMap<string, string>): string {
  const blocks = [...blockModules];
  return `import { WorkerEntrypoint } from "cloudflare:workers";
import { createFlowRunner, createSchema } from ${JSON.stringify(`./${runtimeModule}`)};
${blocks.map(([, file], index) => `import Block${index} from ${JSON.stringify(`./${file}`)};`).join("\n")}

const plan = ${JSON.stringify(plan)};
const classes = { ${blocks.map(([use], index) => `${JSON.stringify(use)}: Block${index}`).join(", ")} };
let hasSchema = false;

export default class extends WorkerEntrypoint {
  async run(from, data) {
    if (!hasSchema) {
      await createSchema(plan, classes, this.env.DB);
      hasSchema = true;
    }
    return createFlowRunner(plan, classes, this.env.DB).run(from, data);
  }
}
`;
}
