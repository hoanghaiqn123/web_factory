import type { Context } from "hono";
import { z } from "zod";
import { buildSiteSchema } from "../dtos/BuildSiteDto";
import type { BuildSiteResponseDto } from "../dtos/BuildSiteDto";
import { projectIdSchema } from "../dtos/LibraryDto";
import { parseBody, parseInput } from "../dtos/ParseInput";
import type { IProjectController } from "../interfaces/IProjectController";
import type { IProjectService } from "../interfaces/IProjectService";
import type { ISiteAgent } from "../interfaces/ISiteAgent";

export class ProjectController implements IProjectController {
  constructor(
    private readonly projectService: IProjectService,
    private readonly siteAgent: ISiteAgent,
  ) {}

  async saveBlueprint(context: Context): Promise<Response> {
    const id = this.readProjectId(context);
    await this.projectService.saveBlueprint(id, await parseBody(context.req, z.unknown()));
    return context.json({ previewPath: toPreviewPath(id) });
  }

  async build(context: Context): Promise<Response> {
    const projectId = this.readProjectId(context);
    const result = await this.siteAgent.build({ projectId, ...(await parseBody(context.req, buildSiteSchema)) });
    const publicColumns = result.isSaved ? await this.projectService.listPublicColumns(projectId) : [];
    const body: BuildSiteResponseDto = { ...result, publicColumns, previewPath: toPreviewPath(projectId) };
    return context.json(body);
  }

  private readProjectId(context: Context): string {
    return parseInput(context.req.param("projectId"), projectIdSchema);
  }
}

function toPreviewPath(projectId: string): string {
  return `/preview/${projectId}/`;
}
