import type { Context } from "hono";

export interface IStyleController {
  list(context: Context): Promise<Response>;
}
