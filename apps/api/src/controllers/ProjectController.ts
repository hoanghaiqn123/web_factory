import type { Context } from "hono";
import { z } from "zod";
import { buildSiteSchema } from "../dtos/BuildSiteDto";
import type { BuildSiteResponseDto } from "../dtos/BuildSiteDto";
import { projectIdSchema } from "../dtos/LibraryDto";
import { setStyleSchema } from "../dtos/ProjectDto";
import type { ProjectResponseDto } from "../dtos/ProjectDto";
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

  async show(context: Context): Promise<Response> {
    return context.json(await this.describe(this.readProjectId(context)));
  }

  async setStyle(context: Context): Promise<Response> {
    const id = this.readProjectId(context);
    await this.projectService.setStyle(id, (await parseBody(context.req, setStyleSchema)).style);
    return context.json(await this.describe(id));
  }

  async build(context: Context): Promise<Response> {
    const projectId = this.readProjectId(context);
    const result = await this.siteAgent.build({ projectId, ...(await parseBody(context.req, buildSiteSchema)) });
    const publicColumns = result.isSaved ? await this.projectService.listPublicColumns(projectId) : [];
    const body: BuildSiteResponseDto = { ...result, publicColumns, previewPath: toPreviewPath(projectId) };
    return context.json(body);
  }

  private async describe(id: string): Promise<ProjectResponseDto> {
    const [{ blueprint }, publicColumns] = await Promise.all([this.projectService.load(id), this.projectService.listPublicColumns(id)]);
    return { style: blueprint.style, publicColumns, previewPath: toPreviewPath(id) };
  }

  private readProjectId(context: Context): string {
    return parseInput(context.req.param("projectId"), projectIdSchema);
  }
}

function toPreviewPath(projectId: string): string {
  return `/preview/${projectId}/`;
}
