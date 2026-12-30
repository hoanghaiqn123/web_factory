import type { Context } from "hono";
import { parseBody, parseInput } from "../dtos/ParseInput";
import { projectIdSchema } from "../dtos/LibraryDto";
import { toProjectResponse } from "../dtos/ProjectDto";
import { drawWireframeSchema, saveWireframeSchema } from "../dtos/WireframeDto";
import type { AgentResponseDto } from "../dtos/WireframeDto";
import type { IWireframeAgent } from "../interfaces/IWireframeAgent";
import type { IWireframeController } from "../interfaces/IWireframeController";
import type { IWireframeService } from "../interfaces/IWireframeService";
import type { IWorkspaceService } from "../interfaces/IWorkspaceService";

export class WireframeController implements IWireframeController {
  constructor(
    private readonly wireframeAgent: IWireframeAgent,
    private readonly wireframeService: IWireframeService,
    private readonly workspaceService: IWorkspaceService,
  ) {}

  async draw(context: Context): Promise<Response> {
    const projectId = this.readProjectId(context);
    const result = await this.wireframeAgent.draw({ projectId, ...(await parseBody(context.req, drawWireframeSchema)) });
    const project = result.isSaved ? toProjectResponse(projectId, await this.workspaceService.load(projectId)) : undefined;
    const body: AgentResponseDto = { ...result, project };
    return context.json(body);
  }

  async save(context: Context): Promise<Response> {
    const id = this.readProjectId(context);
    const { wireframe } = await parseBody(context.req, saveWireframeSchema);
    await this.wireframeService.update(id, wireframe);
    return context.json(toProjectResponse(id, await this.workspaceService.load(id)));
  }

  private readProjectId(context: Context): string {
    return parseInput(context.req.param("projectId"), projectIdSchema);
  }
}
