import type { BlueprintPatch, SchemaError } from "@web-factory/schema";
import type { Project } from "../models/Library";

export interface IProjectService {
  saveBlueprint(id: string, blueprint: unknown): Promise<void>;
  /** Applies a change and saves it when the result is valid. Otherwise keeps it as a draft and returns the errors. */
  patchBlueprint(id: string, patch: BlueprintPatch): Promise<SchemaError[]>;
  /** The columns of saved data that every visitor of the site can see. */
  listPublicColumns(id: string): Promise<string[]>;
  load(id: string): Promise<Project>;
}
