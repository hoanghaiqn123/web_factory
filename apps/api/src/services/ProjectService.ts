import { applyPatch, blueprintSchema, dropWrongConnections, listPublicColumns, parseBlueprint } from "@web-factory/schema";
import type { Blueprint, BlueprintDraft, BlueprintPatch, ManifestMap, CheckResult, SchemaError } from "@web-factory/schema";
import { AppError } from "../errors/AppError";
import type { IBlockRepository } from "../interfaces/IBlockRepository";
import type { IProjectRepository } from "../interfaces/IProjectRepository";
import type { IProjectService } from "../interfaces/IProjectService";
import type { IStyleRepository } from "../interfaces/IStyleRepository";
import type { LibraryBlock, Project } from "../models/Library";
import { findStyleErrors } from "./FindStyleErrors";

export class ProjectService implements IProjectService {
  constructor(
    private readonly projectRepository: IProjectRepository,
    private readonly blockRepository: IBlockRepository,
    private readonly styleRepository: IStyleRepository,
  ) {}

  async saveBlueprint(id: string, input: unknown): Promise<void> {
    const result = await this.check(input);
    if (!result.ok) throw new AppError("invalid_blueprint", 400, "Blueprint không hợp lệ.", { details: result.errors });
    await this.projectRepository.save(id, result.value);
  }

  startDraft(id: string, draft: BlueprintDraft): Promise<void> {
    return this.projectRepository.saveDraft(id, draft);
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

  async setStyle(id: string, style: string): Promise<void> {
    const { blueprint } = await this.load(id);
    await this.saveBlueprint(id, { ...blueprint, style });
  }

  async listPublicColumns(id: string): Promise<string[]> {
    const { blueprint, library } = await this.load(id);
    return listPublicColumns(blueprint, toManifests(library));
  }

  async load(id: string): Promise<Project> {
    const project = await this.find(id);
    if (!project) throw new AppError("project_not_found", 404, `Không có dự án "${id}".`);
    return project;
  }

  async find(id: string): Promise<Project | undefined> {
    const blueprint = await this.projectRepository.findBlueprint(id);
    if (!blueprint) return undefined;
    const [library, style] = await Promise.all([
      this.findLibrary(blueprint),
      blueprint.style ? this.styleRepository.findById(blueprint.style) : undefined,
    ]);
    return { id, blueprint, library, style };
  }

  private async check(input: unknown): Promise<CheckResult<Blueprint>> {
    // The structure has to be right before the block ids can be read. parseBlueprint reports it when it is not.
    const structure = blueprintSchema.safeParse(input);
    const blueprint = structure.success ? structure.data : undefined;
    const [library, styleErrors] = await Promise.all([this.findLibrary(blueprint), findStyleErrors(this.styleRepository, blueprint?.style)]);
    const result = parseBlueprint(input, toManifests(library));
    if (styleErrors.length === 0) return result;
    return { ok: false, errors: [...styleErrors, ...(result.ok ? [] : result.errors)] };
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
