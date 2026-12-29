export type AppErrorStatus = 400 | 403 | 404 | 429 | 500 | 502;

export interface IAppError {
  readonly code: string;
  readonly status: AppErrorStatus;
  readonly message: string;
}
