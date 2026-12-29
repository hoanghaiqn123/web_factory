import type { Context } from "hono";
import { z } from "zod";
import { projectIdSchema } from "../dtos/LibraryDto";
import { parseBody, parseInput } from "../dtos/ParseInput";
import type { IProjectController } from "../interfaces/IProjectController";
import type { IProjectService } from "../interfaces/IProjectService";

export class ProjectController implements IProjectController {
  constructor(private readonly projectService: IProjectService) {}

  async saveBlueprint(context: Context): Promise<Response> {
    const id = parseInput(context.req.param("projectId"), projectIdSchema);
    await this.projectService.saveBlueprint(id, await parseBody(context.req, z.unknown()));
    return context.json({ previewPath: `/preview/${id}/` });
  }
}
