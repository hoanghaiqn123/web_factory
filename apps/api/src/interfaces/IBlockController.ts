import type { Context } from "hono";

export interface IBlockController {
  publish(context: Context): Promise<Response>;
}
