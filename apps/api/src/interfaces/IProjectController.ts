import type { Context } from "hono";

export interface IProjectController {
  saveBlueprint(context: Context): Promise<Response>;
  build(context: Context): Promise<Response>;
}
