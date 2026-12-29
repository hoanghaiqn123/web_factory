import type { Context, Next } from "hono";
import { AppError } from "../errors/AppError";
import type { IMiddleware } from "../interfaces/IMiddleware";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** Without sign-in, any website open in the browser could call the local API and spend AI credit. */
export class LocalOriginMiddleware implements IMiddleware {
  async handle(context: Context, next: Next): Promise<void> {
    const origin = context.req.header("origin");
    // Browsers always send the header on such requests. Tools such as curl and MCP clients do not.
    if (origin !== undefined && !LOCAL_HOSTS.has(URL.parse(origin)?.hostname ?? "")) {
      throw new AppError("forbidden_origin", 403, "Trang web này không được phép gọi API.");
    }
    await next();
  }
}
