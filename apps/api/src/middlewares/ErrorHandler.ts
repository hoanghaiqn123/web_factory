import type { Context } from "hono";
import type { ErrorResponseDto } from "../dtos/AiDto";
import { AppError } from "../errors/AppError";
import type { IErrorHandler } from "../interfaces/IErrorHandler";

export class ErrorHandler implements IErrorHandler {
  handle(error: Error, context: Context): Response {
    if (error instanceof AppError) {
      const body: ErrorResponseDto = {
        error: { code: error.code, message: error.message, ...(error.details && { details: error.details }) },
      };
      return context.json(body, error.status);
    }

    console.error("Unhandled error", error);
    const body: ErrorResponseDto = { error: { code: "internal", message: "Có lỗi xảy ra, hãy thử lại." } };
    return context.json(body, 500);
  }
}
