import type { Context } from "hono";

export interface IProjectController {
  saveBlueprint(context: Context): Promise<Response>;
  show(context: Context): Promise<Response>;
  setStyle(context: Context): Promise<Response>;
  build(context: Context): Promise<Response>;
}
