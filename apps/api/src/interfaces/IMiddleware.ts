import type { Context, Next } from "hono";

export interface IMiddleware {
  handle(context: Context, next: Next): Promise<void>;
}
