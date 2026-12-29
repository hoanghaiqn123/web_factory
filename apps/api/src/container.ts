import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import { AiController } from "./controllers/ai.controller";
import type { Env } from "./env";
import type { IAiController } from "./interfaces/ai-controller.interface";
import type { IAiProvider } from "./interfaces/ai-provider.interface";
import type { IErrorHandler } from "./interfaces/error-handler.interface";
import type { IMiddleware } from "./interfaces/middleware.interface";
import { DevelopmentOnlyMiddleware } from "./middlewares/development-only.middleware";
import { ErrorHandler } from "./middlewares/error.handler";
import { AiErrorMapper } from "./providers/ai-error.mapper";
import { ClaudeProvider } from "./providers/claude.provider";
import { DeepSeekProvider } from "./providers/deepseek.provider";
import { OpenAiProvider } from "./providers/openai.provider";
import { AiService } from "./services/ai.service";

const DEEPSEEK_BASE_URL = "https://api.deepseek.com";

export type Container = {
  aiController: IAiController;
  developmentOnly: IMiddleware;
  errorHandler: IErrorHandler;
};

/** The only place that creates and connects classes. Called once per request. */
export function createContainer(env: Env): Container {
  return {
    aiController: new AiController(new AiService(createAiProviders(env))),
    developmentOnly: new DevelopmentOnlyMiddleware(env.ENVIRONMENT),
    errorHandler: new ErrorHandler(),
  };
}

function createAiProviders(env: Env): IAiProvider[] {
  const errorMapper = new AiErrorMapper();
  const providers: IAiProvider[] = [];

  if (env.ANTHROPIC_API_KEY) {
    providers.push(new ClaudeProvider(new Anthropic({ apiKey: env.ANTHROPIC_API_KEY }), errorMapper));
  }
  if (env.OPENAI_API_KEY) {
    providers.push(new OpenAiProvider(new OpenAI({ apiKey: env.OPENAI_API_KEY }), errorMapper));
  }
  if (env.DEEPSEEK_API_KEY) {
    const client = new OpenAI({ apiKey: env.DEEPSEEK_API_KEY, baseURL: DEEPSEEK_BASE_URL });
    providers.push(new DeepSeekProvider(client, errorMapper));
  }
  return providers;
}
