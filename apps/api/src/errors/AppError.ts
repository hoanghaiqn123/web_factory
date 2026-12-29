import type { SchemaError } from "@web-factory/schema";
import type { AppErrorStatus, IAppError } from "../interfaces/IAppError";

type AppErrorOptions = ErrorOptions & { details?: SchemaError[] };

/** An error whose message is safe to show to the user. */
export class AppError extends Error implements IAppError {
  readonly details: SchemaError[] | undefined;

  constructor(
    readonly code: string,
    readonly status: AppErrorStatus,
    message: string,
    options: AppErrorOptions = {},
  ) {
    super(message, options);
    this.name = "AppError";
    this.details = options.details;
  }
}
