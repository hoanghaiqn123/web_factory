import type { Blueprint } from "@web-factory/schema";
import type { IProjectRepository } from "../src/interfaces/IProjectRepository";

export class FakeProjectRepository implements IProjectRepository {
  readonly blueprints = new Map<string, Blueprint>();

  async save(id: string, blueprint: Blueprint): Promise<void> {
    this.blueprints.set(id, blueprint);
  }

  async findBlueprint(id: string): Promise<Blueprint | undefined> {
    return this.blueprints.get(id);
  }
}
