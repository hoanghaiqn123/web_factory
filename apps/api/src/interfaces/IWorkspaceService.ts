import type { Workspace } from "../models/Workspace";

export interface IWorkspaceService {
  load(id: string): Promise<Workspace>;
  /** Gives the wireframe and the site another style. The rest stays as it is. */
  setStyle(id: string, style: string): Promise<Workspace>;
}
