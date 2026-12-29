import type { Blueprint, BlueprintDraft } from "@web-factory/schema";

export interface IProjectRepository {
  /** Saves a checked blueprint and drops the draft. */
  save(id: string, blueprint: Blueprint): Promise<void>;
  findBlueprint(id: string): Promise<Blueprint | undefined>;
  /** Keeps a blueprint that still has errors, so that an agent can fix only the wrong part. */
  saveDraft(id: string, draft: BlueprintDraft): Promise<void>;
  findDraft(id: string): Promise<BlueprintDraft | undefined>;
}
