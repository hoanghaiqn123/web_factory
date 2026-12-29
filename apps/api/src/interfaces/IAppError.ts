import type { SchemaError } from "@web-factory/schema";

export type AppErrorStatus = 400 | 403 | 404 | 409 | 413 | 429 | 500 | 502;

export interface IAppError {
  readonly code: string;
  readonly status: AppErrorStatus;
  readonly message: string;
  /** Every problem found in a block or blueprint, for the agent that wrote it. */
  readonly details: SchemaError[] | undefined;
}
