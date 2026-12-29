import type { Context } from "hono";

export interface IAiController {
  listModels(context: Context): Promise<Response>;
  generate(context: Context): Promise<Response>;
}
