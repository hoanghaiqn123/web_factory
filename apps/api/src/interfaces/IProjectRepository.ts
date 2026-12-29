import type { Blueprint } from "@web-factory/schema";

export interface IProjectRepository {
  save(id: string, blueprint: Blueprint): Promise<void>;
  findBlueprint(id: string): Promise<Blueprint | undefined>;
}
