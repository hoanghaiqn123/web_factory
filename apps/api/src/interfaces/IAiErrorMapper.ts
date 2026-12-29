import type { IAppError } from "./IAppError";

export interface IAiErrorMapper {
  /** Turns any error thrown by a vendor SDK into one that is safe to show. */
  toAppError(providerName: string, error: unknown): IAppError;
}
