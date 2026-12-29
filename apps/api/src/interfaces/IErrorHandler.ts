import type { Context } from "hono";

export interface IErrorHandler {
  handle(error: Error, context: Context): Response;
}
