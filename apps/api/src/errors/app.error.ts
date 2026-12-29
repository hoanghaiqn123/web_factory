import type { AppErrorStatus, IAppError } from "../interfaces/app-error.interface";

/** An error whose message is safe to show to the user. */
export class AppError extends Error implements IAppError {
  constructor(
    readonly code: string,
    readonly status: AppErrorStatus,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "AppError";
  }
}
