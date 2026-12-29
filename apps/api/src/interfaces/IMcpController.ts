import type { Context } from "hono";

export interface IMcpController {
  handle(context: Context): Promise<Response>;
}
