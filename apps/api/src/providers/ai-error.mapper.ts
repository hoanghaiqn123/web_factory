import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import { AppError } from "../errors/app.error";
import type { IAiErrorMapper } from "../interfaces/ai-error-mapper.interface";
import type { IAppError } from "../interfaces/app-error.interface";

export class AiErrorMapper implements IAiErrorMapper {
  toAppError(providerName: string, error: unknown): IAppError {
    const options = { cause: error };

    if (error instanceof Anthropic.APIConnectionError || error instanceof OpenAI.APIConnectionError) {
      return new AppError("ai_unreachable", 502, `Không kết nối được tới ${providerName}.`, options);
    }
    if (!(error instanceof Anthropic.APIError || error instanceof OpenAI.APIError)) {
      return new AppError("ai_failed", 502, `${providerName} trả về kết quả không hợp lệ.`, options);
    }

    switch (error.status) {
      case 400:
      case 422:
        return new AppError("ai_bad_request", 400, `${providerName} từ chối yêu cầu: ${error.message}`, options);
      case 401:
      case 403:
        return new AppError("ai_auth", 502, `API key của ${providerName} không hợp lệ hoặc không có quyền.`, options);
      case 402:
        return new AppError("ai_billing", 502, `Tài khoản ${providerName} đã hết số dư.`, options);
      case 404:
        return new AppError("ai_model_not_found", 404, `${providerName} không có model này.`, options);
      case 429:
        return new AppError("ai_rate_limit", 429, `${providerName} đang giới hạn lượt gọi hoặc đã hết hạn mức.`, options);
      default:
        return new AppError("ai_failed", 502, `${providerName} đang gặp lỗi, hãy thử lại sau.`, options);
    }
  }
}
