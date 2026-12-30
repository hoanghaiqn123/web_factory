import type { Context } from "hono";

export interface IWireframeController {
  draw(context: Context): Promise<Response>;
  save(context: Context): Promise<Response>;
}
