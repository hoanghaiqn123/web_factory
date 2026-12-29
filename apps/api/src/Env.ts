import type { ProjectDatabase } from "./durable/ProjectDatabase";

export type Env = {
  ENVIRONMENT: string;
  ANTHROPIC_API_KEY?: string;
  OPENAI_API_KEY?: string;
  DEEPSEEK_API_KEY?: string;
  /** The block library and the projects. */
  DB: D1Database;
  /** Starts a Dynamic Worker for the backend of a project. */
  LOADER: WorkerLoader;
  /** One SQLite database per project. */
  PROJECT_DATABASES: DurableObjectNamespace<ProjectDatabase>;
};
