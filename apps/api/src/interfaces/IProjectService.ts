import type { Project } from "../models/Library";

export interface IProjectService {
  saveBlueprint(id: string, blueprint: unknown): Promise<void>;
  load(id: string): Promise<Project>;
}
