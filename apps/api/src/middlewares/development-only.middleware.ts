import type { Context, Next } from "hono";
import { AppError } from "../errors/app.error";
import type { IMiddleware } from "../interfaces/middleware.interface";

/**
 * There is no sign-in yet, so a deployed Worker would let anyone spend our AI credit.
 * Replace this with real authentication before deploying.
 */
export class DevelopmentOnlyMiddleware implements IMiddleware {
  constructor(private readonly environment: string) {}

  async handle(_context: Context, next: Next): Promise<void> {
    if (this.environment !== "development") {
      throw new AppError("not_available", 403, "API này chỉ dùng được khi chạy trên máy cá nhân.");
    }
    await next();
  }
}
