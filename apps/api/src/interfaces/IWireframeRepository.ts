import type { ProjectWireframe } from "../models/Wireframe";

export interface IWireframeRepository {
  save(id: string, draft: ProjectWireframe): Promise<void>;
  find(id: string): Promise<ProjectWireframe | undefined>;
}
