import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import { AiController } from "./controllers/AiController";
import type { Env } from "./Env";
import type { IAiController } from "./interfaces/IAiController";
import type { IAiProvider } from "./interfaces/IAiProvider";
import type { IErrorHandler } from "./interfaces/IErrorHandler";
import type { IMiddleware } from "./interfaces/IMiddleware";
import { DevelopmentOnlyMiddleware } from "./middlewares/DevelopmentOnlyMiddleware";
import { ErrorHandler } from "./middlewares/ErrorHandler";
import { AiErrorMapper } from "./providers/AiErrorMapper";
import { ClaudeProvider } from "./providers/ClaudeProvider";
import { DeepSeekProvider } from "./providers/DeepSeekProvider";
import { OpenAiProvider } from "./providers/OpenAiProvider";
import { AiService } from "./services/AiService";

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
