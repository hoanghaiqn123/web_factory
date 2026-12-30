import { AppError } from "../errors/AppError";
import type { IProjectService } from "../interfaces/IProjectService";
import type { IWireframeService } from "../interfaces/IWireframeService";
import type { IWorkspaceService } from "../interfaces/IWorkspaceService";
import type { Workspace } from "../models/Workspace";

export class WorkspaceService implements IWorkspaceService {
  constructor(
    private readonly projectService: IProjectService,
    private readonly wireframeService: IWireframeService,
  ) {}

  async load(id: string): Promise<Workspace> {
    const [draft, project] = await Promise.all([this.wireframeService.find(id), this.projectService.find(id)]);
    if (!draft && !project) throw new AppError("project_not_found", 404, `Không có dự án "${id}".`);
    return {
      draft,
      site: project && { blueprint: project.blueprint, publicColumns: await this.projectService.listPublicColumns(id) },
    };
  }

  async setStyle(id: string, style: string): Promise<Workspace> {
    const { draft, site } = await this.load(id);
    // Both change, because assembling the wireframe again must not bring the old style back.
    if (draft) await this.wireframeService.update(id, { ...draft.wireframe, style });
    if (site) await this.projectService.setStyle(id, style);
    return this.load(id);
  }
}
