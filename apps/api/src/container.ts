import Anthropic from "@anthropic-ai/sdk";
import runtimeCode from "@web-factory/runtime/backend-code";
import importMap from "@web-factory/runtime/import-map";
import { exports } from "cloudflare:workers";
import OpenAI from "openai";
import { AiController } from "./controllers/AiController";
import { BlockController } from "./controllers/BlockController";
import { PreviewController } from "./controllers/PreviewController";
import { ProjectController } from "./controllers/ProjectController";
import type { Env } from "./Env";
import type { IAiController } from "./interfaces/IAiController";
import type { IAiProvider } from "./interfaces/IAiProvider";
import type { IBlockController } from "./interfaces/IBlockController";
import type { IErrorHandler } from "./interfaces/IErrorHandler";
import type { IMiddleware } from "./interfaces/IMiddleware";
import type { IPreviewController } from "./interfaces/IPreviewController";
import type { IProjectController } from "./interfaces/IProjectController";
import { DevelopmentOnlyMiddleware } from "./middlewares/DevelopmentOnlyMiddleware";
import { ErrorHandler } from "./middlewares/ErrorHandler";
import { AiErrorMapper } from "./providers/AiErrorMapper";
import { ClaudeProvider } from "./providers/ClaudeProvider";
import { DeepSeekProvider } from "./providers/DeepSeekProvider";
import { OpenAiProvider } from "./providers/OpenAiProvider";
import { BlockRepository } from "./repositories/BlockRepository";
import { ProjectRepository } from "./repositories/ProjectRepository";
import { AiService } from "./services/AiService";
import { BackendLauncher } from "./services/BackendLauncher";
import { BlockCompiler } from "./services/BlockCompiler";
import { BlockService } from "./services/BlockService";
import { PageRenderer } from "./services/PageRenderer";
import { PreviewService } from "./services/PreviewService";
import { ProjectService } from "./services/ProjectService";

const DEEPSEEK_BASE_URL = "https://api.deepseek.com";

export type Container = {
  aiController: IAiController;
  blockController: IBlockController;
  projectController: IProjectController;
  previewController: IPreviewController;
  developmentOnly: IMiddleware;
  errorHandler: IErrorHandler;
};

/** The only place that creates and connects classes. Called once per request. */
export function createContainer(env: Env): Container {
  const blockRepository = new BlockRepository(env.DB);
  const projectService = new ProjectService(new ProjectRepository(env.DB), blockRepository);
  const blockCompiler = new BlockCompiler(new Set(Object.keys(importMap.imports)));
  const backendLauncher = new BackendLauncher(env.LOADER, runtimeCode, (projectId) =>
    exports.DatabaseBinding({ props: { projectId } }),
  );
  const previewService = new PreviewService(projectService, blockRepository, backendLauncher);

  return {
    aiController: new AiController(new AiService(createAiProviders(env))),
    blockController: new BlockController(new BlockService(blockRepository, blockCompiler)),
    projectController: new ProjectController(projectService),
    previewController: new PreviewController(previewService, new PageRenderer(importMap)),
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
