import type { IAppError } from "./app-error.interface";

export interface IAiErrorMapper {
  /** Turns any error thrown by a vendor SDK into one that is safe to show. */
  toAppError(providerName: string, error: unknown): IAppError;
}
