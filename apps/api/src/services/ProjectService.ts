import { applyPatch, blueprintSchema, dropWrongConnections, listPublicColumns, parseBlueprint } from "@web-factory/schema";
import type { Blueprint, BlueprintPatch, ManifestMap, CheckResult, SchemaError } from "@web-factory/schema";
import { AppError } from "../errors/AppError";
import type { IBlockRepository } from "../interfaces/IBlockRepository";
import type { IProjectRepository } from "../interfaces/IProjectRepository";
import type { IProjectService } from "../interfaces/IProjectService";
import type { LibraryBlock, Project } from "../models/Library";

export class ProjectService implements IProjectService {
  constructor(
    private readonly projectRepository: IProjectRepository,
    private readonly blockRepository: IBlockRepository,
  ) {}

  async saveBlueprint(id: string, input: unknown): Promise<void> {
    const result = await this.check(input);
    if (!result.ok) throw new AppError("invalid_blueprint", 400, "Blueprint không hợp lệ.", { details: result.errors });
    await this.projectRepository.save(id, result.value);
  }

  async patchBlueprint(id: string, patch: BlueprintPatch): Promise<SchemaError[]> {
    const current = (await this.projectRepository.findDraft(id)) ?? (await this.projectRepository.findBlueprint(id));
    const draft = applyPatch(current, patch);
    const result = await this.check(draft);
    if (result.ok) {
      await this.projectRepository.save(id, result.value);
      return [];
    }
    await this.projectRepository.saveDraft(id, dropWrongConnections(draft, result.errors));
    return result.errors;
  }

  async listPublicColumns(id: string): Promise<string[]> {
    const { blueprint, library } = await this.load(id);
    return listPublicColumns(blueprint, toManifests(library));
  }

  async load(id: string): Promise<Project> {
    const blueprint = await this.projectRepository.findBlueprint(id);
    if (!blueprint) throw new AppError("project_not_found", 404, `Không có dự án "${id}".`);
    return { id, blueprint, library: await this.findLibrary(blueprint) };
  }

  private async check(input: unknown): Promise<CheckResult<Blueprint>> {
    // The structure has to be right before the block ids can be read. parseBlueprint reports it when it is not.
    const structure = blueprintSchema.safeParse(input);
    const library = await this.findLibrary(structure.success ? structure.data : undefined);
    return parseBlueprint(input, toManifests(library));
  }

  private async findLibrary(blueprint: Blueprint | undefined): Promise<Map<string, LibraryBlock>> {
    const ids = [...new Set(blueprint?.blocks.map(({ use }) => use))];
    const blocks = ids.length > 0 ? await this.blockRepository.findByIds(ids) : [];
    return new Map(blocks.map((block) => [block.manifest.id, block]));
  }
}

function toManifests(library: Project["library"]): ManifestMap {
  return new Map([...library].map(([id, { manifest }]) => [id, manifest]));
}
