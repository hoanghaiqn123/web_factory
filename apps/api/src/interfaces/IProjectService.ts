import type { BlueprintDraft, BlueprintPatch, SchemaError } from "@web-factory/schema";
import type { Project } from "../models/Library";

export interface IProjectService {
  saveBlueprint(id: string, blueprint: unknown): Promise<void>;
  /** Replaces the draft, so that the next patches build on this one and not on the saved site. */
  startDraft(id: string, draft: BlueprintDraft): Promise<void>;
  /** Applies a change and saves it when the result is valid. Otherwise keeps it as a draft and returns the errors. */
  patchBlueprint(id: string, patch: BlueprintPatch): Promise<SchemaError[]>;
  /** Gives a saved site another style. The rest stays as it is. */
  setStyle(id: string, style: string): Promise<void>;
  /** The columns of saved data that every visitor of the site can see. */
  listPublicColumns(id: string): Promise<string[]>;
  find(id: string): Promise<Project | undefined>;
  load(id: string): Promise<Project>;
}
