import { parseWireframe, wireframeSchema } from "@web-factory/schema";
import type { CheckResult, SchemaError, Wireframe } from "@web-factory/schema";
import { AppError } from "../errors/AppError";
import type { IBlockService } from "../interfaces/IBlockService";
import type { IStyleRepository } from "../interfaces/IStyleRepository";
import type { IWireframeRepository } from "../interfaces/IWireframeRepository";
import type { IWireframeService } from "../interfaces/IWireframeService";
import type { ProjectWireframe } from "../models/Wireframe";
import { findStyleErrors } from "./FindStyleErrors";

export class WireframeService implements IWireframeService {
  constructor(
    private readonly wireframeRepository: IWireframeRepository,
    private readonly blockService: IBlockService,
    private readonly styleRepository: IStyleRepository,
  ) {}

  async propose(id: string, prompt: string, input: unknown): Promise<SchemaError[]> {
    const result = await this.check(input);
    if (!result.ok) return result.errors;
    await this.wireframeRepository.save(id, { prompt, wireframe: result.value });
    return [];
  }

  async update(id: string, input: unknown): Promise<ProjectWireframe> {
    const [current, result] = await Promise.all([this.find(id), this.check(input)]);
    if (!current) throw new AppError("wireframe_not_found", 404, `Dự án "${id}" chưa có wireframe.`);
    if (!result.ok) throw new AppError("invalid_wireframe", 400, "Wireframe không hợp lệ.", { details: result.errors });
    const updated = { prompt: current.prompt, wireframe: result.value };
    await this.wireframeRepository.save(id, updated);
    return updated;
  }

  find(id: string): Promise<ProjectWireframe | undefined> {
    return this.wireframeRepository.find(id);
  }

  private async check(input: unknown): Promise<CheckResult<Wireframe>> {
    // The structure has to be right before the block ids can be read. parseWireframe reports it when it is not.
    const { data } = wireframeSchema.safeParse(input);
    const [manifests, styleErrors] = await Promise.all([
      this.blockService.findManifests(data?.sections.map(({ use }) => use) ?? []),
      findStyleErrors(this.styleRepository, data?.style),
    ]);
    const result = parseWireframe(input, manifests);
    if (styleErrors.length === 0) return result;
    return { ok: false, errors: [...styleErrors, ...(result.ok ? [] : result.errors)] };
  }
}
