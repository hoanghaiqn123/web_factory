import type { IWireframeRepository } from "../src/interfaces/IWireframeRepository";
import type { ProjectWireframe } from "../src/models/Wireframe";

export class FakeWireframeRepository implements IWireframeRepository {
  readonly drafts = new Map<string, ProjectWireframe>();

  async save(id: string, draft: ProjectWireframe): Promise<void> {
    this.drafts.set(id, draft);
  }

  async find(id: string): Promise<ProjectWireframe | undefined> {
    return this.drafts.get(id);
  }
}
