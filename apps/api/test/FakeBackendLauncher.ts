import type { Delivery } from "@web-factory/runtime";
import type { IBackendLauncher } from "../src/interfaces/IBackendLauncher";
import type { Project } from "../src/models/Library";

export class FakeBackendLauncher implements IBackendLauncher {
  readonly calls: { projectId: string; from: string; data: unknown }[] = [];

  async run(project: Project, from: string, data: unknown): Promise<Delivery[]> {
    this.calls.push({ projectId: project.id, from, data });
    return [{ to: "form.status", data: { ok: true } }];
  }
}
