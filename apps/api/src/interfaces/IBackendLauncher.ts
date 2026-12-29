import type { Delivery } from "@web-factory/runtime";
import type { Project } from "../models/Library";

export interface IBackendLauncher {
  /** Runs one flow in the project's own sandbox. */
  run(project: Project, from: string, data: unknown): Promise<Delivery[]>;
}
