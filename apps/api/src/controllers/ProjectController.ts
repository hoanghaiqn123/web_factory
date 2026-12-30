import type { Context } from "hono";
import { z } from "zod";
import { projectIdSchema } from "../dtos/LibraryDto";
import { parseBody, parseInput } from "../dtos/ParseInput";
import { setStyleSchema, toPreviewPath, toProjectResponse } from "../dtos/ProjectDto";
import { buildSiteSchema } from "../dtos/WireframeDto";
import type { AgentResponseDto } from "../dtos/WireframeDto";
import type { IProjectController } from "../interfaces/IProjectController";
import type { IProjectService } from "../interfaces/IProjectService";
import type { ISiteAgent } from "../interfaces/ISiteAgent";
import type { IWireframeService } from "../interfaces/IWireframeService";
import type { IWorkspaceService } from "../interfaces/IWorkspaceService";

export class ProjectController implements IProjectController {
  constructor(
    private readonly projectService: IProjectService,
    private readonly wireframeService: IWireframeService,
    private readonly workspaceService: IWorkspaceService,
    private readonly siteAgent: ISiteAgent,
  ) {}

  async saveBlueprint(context: Context): Promise<Response> {
    const id = this.readProjectId(context);
    await this.projectService.saveBlueprint(id, await parseBody(context.req, z.unknown()));
    return context.json({ previewPath: toPreviewPath(id) });
  }

  async show(context: Context): Promise<Response> {
    const id = this.readProjectId(context);
    return context.json(toProjectResponse(id, await this.workspaceService.load(id)));
  }

  async setStyle(context: Context): Promise<Response> {
    const id = this.readProjectId(context);
    const { style } = await parseBody(context.req, setStyleSchema);
    return context.json(toProjectResponse(id, await this.workspaceService.setStyle(id, style)));
  }

  async build(context: Context): Promise<Response> {
    const projectId = this.readProjectId(context);
    const { wireframe: approved, ...model } = await parseBody(context.req, buildSiteSchema);
    const { prompt, wireframe } = await this.wireframeService.update(projectId, approved);
    const result = await this.siteAgent.build({ projectId, ...model, prompt, wireframe });
    const project = toProjectResponse(projectId, await this.workspaceService.load(projectId));
    const body: AgentResponseDto = { ...result, project };
    return context.json(body);
  }

  private readProjectId(context: Context): string {
    return parseInput(context.req.param("projectId"), projectIdSchema);
  }
}
