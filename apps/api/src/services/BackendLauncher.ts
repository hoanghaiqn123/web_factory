import type { Delivery } from "@web-factory/runtime";
import { AppError } from "../errors/AppError";
import type { IBackendLauncher } from "../interfaces/IBackendLauncher";
import type { Project } from "../models/Library";
import { createBackendPlan, createMainModule } from "./BackendCode";

const COMPATIBILITY_DATE = "2026-12-15";
const LIMITS = { cpuMs: 50, subRequests: 50 };
const RUNTIME_MODULE = "runtime.js";

type BackendEntrypoint = { run(from: string, data: unknown): Promise<Delivery[]> };

export class BackendLauncher implements IBackendLauncher {
  constructor(
    private readonly loader: WorkerLoader,
    private readonly runtimeCode: string,
    private readonly createDatabase: (projectId: string) => unknown,
  ) {}

  async run(project: Project, from: string, data: unknown): Promise<Delivery[]> {
    const plan = createBackendPlan(project);
    const uses = [...new Set(plan.blocks.map(({ use }) => use))];
    const files = new Map(uses.map((use, index) => [use, `block${index}.js`]));
    const main = createMainModule(plan, RUNTIME_MODULE, files);

    // Block versions never change, so these two texts identify the code. Cloudflare bills each new id or code once a day.
    const id = `${project.id}:${await hash(main + this.runtimeCode)}`;
    const worker = this.loader.get(id, async () => ({
      compatibilityDate: COMPATIBILITY_DATE,
      mainModule: "main.js",
      modules: {
        "main.js": main,
        [RUNTIME_MODULE]: this.runtimeCode,
        ...Object.fromEntries([...files].map(([use, file]) => [file, project.library.get(use)?.js ?? ""])),
      },
      env: { DB: this.createDatabase(project.id) },
      globalOutbound: null,
      limits: LIMITS,
    }));

    try {
      const deliveries = await (worker.getEntrypoint() as unknown as BackendEntrypoint).run(from, data);
      // Copies the data, because the original belongs to a connection that ends with this request.
      return structuredClone(deliveries);
    } catch (error) {
      console.error(`Flow failed in project "${project.id}"`, error);
      throw new AppError("flow_failed", 502, "BE của trang gặp lỗi khi xử lý yêu cầu.", { cause: error });
    }
  }
}

async function hash(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return new Uint8Array(digest).toHex();
}
