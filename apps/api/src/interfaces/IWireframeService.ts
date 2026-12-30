import type { SchemaError } from "@web-factory/schema";
import type { ProjectWireframe } from "../models/Wireframe";

export interface IWireframeService {
  /** Saves a wireframe that a model proposed. Returns the errors when it is wrong. */
  propose(id: string, prompt: string, wireframe: unknown): Promise<SchemaError[]>;
  /** Saves the changes of the user. */
  update(id: string, wireframe: unknown): Promise<ProjectWireframe>;
  find(id: string): Promise<ProjectWireframe | undefined>;
}
