import Anthropic from "@anthropic-ai/sdk";
import runtimeCode from "@web-factory/runtime/backend-code";
import importMap from "@web-factory/runtime/import-map";
import { exports } from "cloudflare:workers";
import OpenAI from "openai";
import { AgentRunner } from "./agents/AgentRunner";
import { SiteAgent } from "./agents/SiteAgent";
import { WireframeAgent } from "./agents/WireframeAgent";
import { AiController } from "./controllers/AiController";
import { BlockController } from "./controllers/BlockController";
import { McpController } from "./controllers/McpController";
import { PreviewController } from "./controllers/PreviewController";
import { ProjectController } from "./controllers/ProjectController";
import { StyleController } from "./controllers/StyleController";
import { WireframeController } from "./controllers/WireframeController";
import type { Env } from "./Env";
import type { IAiController } from "./interfaces/IAiController";
import type { IAiProvider } from "./interfaces/IAiProvider";
import type { IBlockController } from "./interfaces/IBlockController";
import type { IErrorHandler } from "./interfaces/IErrorHandler";
import type { IMcpController } from "./interfaces/IMcpController";
import type { IMiddleware } from "./interfaces/IMiddleware";
import type { IPreviewController } from "./interfaces/IPreviewController";
import type { IProjectController } from "./interfaces/IProjectController";
import type { IStyleController } from "./interfaces/IStyleController";
import type { CreateToolbox } from "./interfaces/IToolbox";
import type { IWireframeController } from "./interfaces/IWireframeController";
import { DevelopmentOnlyMiddleware } from "./middlewares/DevelopmentOnlyMiddleware";
import { ErrorHandler } from "./middlewares/ErrorHandler";
import { LocalOriginMiddleware } from "./middlewares/LocalOriginMiddleware";
import { AiErrorMapper } from "./providers/AiErrorMapper";
import { ClaudeProvider } from "./providers/ClaudeProvider";
import { DeepSeekProvider } from "./providers/DeepSeekProvider";
import { OpenAiProvider } from "./providers/OpenAiProvider";
import { BlockRepository } from "./repositories/BlockRepository";
import { ProjectRepository } from "./repositories/ProjectRepository";
import { StyleRepository } from "./repositories/StyleRepository";
import { WireframeRepository } from "./repositories/WireframeRepository";
import { AiService } from "./services/AiService";
import { BackendLauncher } from "./services/BackendLauncher";
import { BlockCompiler } from "./services/BlockCompiler";
import { BlockService } from "./services/BlockService";
import { PageRenderer } from "./services/PageRenderer";
import { PreviewService } from "./services/PreviewService";
import { ProjectService } from "./services/ProjectService";
import { StyleService } from "./services/StyleService";
import { WireframeService } from "./services/WireframeService";
import { WorkspaceService } from "./services/WorkspaceService";
import { ApplyBlueprintTool } from "./tools/ApplyBlueprintTool";
import { DrawWireframeTool } from "./tools/DrawWireframeTool";
import { FillWireframeTool } from "./tools/FillWireframeTool";
import { SearchBlocksTool } from "./tools/SearchBlocksTool";
import { Toolbox } from "./tools/Toolbox";

const DEEPSEEK_BASE_URL = "https://api.deepseek.com";

export type Container = {
  aiController: IAiController;
  blockController: IBlockController;
  projectController: IProjectController;
  styleController: IStyleController;
  wireframeController: IWireframeController;
  mcpController: IMcpController;
  previewController: IPreviewController;
  developmentOnly: IMiddleware;
  localOrigin: IMiddleware;
  errorHandler: IErrorHandler;
};

/** The only place that creates and connects classes. Called once per request. */
export function createContainer(env: Env): Container {
  const aiService = new AiService(createAiProviders(env));
  const blockRepository = new BlockRepository(env.DB);
  const styleRepository = new StyleRepository(env.DB);
  const projectService = new ProjectService(new ProjectRepository(env.DB), blockRepository, styleRepository);
  const blockCompiler = new BlockCompiler(new Set(Object.keys(importMap.imports)));
  const backendLauncher = new BackendLauncher(env.LOADER, runtimeCode, (projectId) =>
    exports.DatabaseBinding({ props: { projectId } }),
  );
  const previewService = new PreviewService(projectService, blockRepository, styleRepository, backendLauncher);
  const createMcpToolbox: CreateToolbox = (projectId) =>
    new Toolbox([new SearchBlocksTool(blockRepository, styleRepository), new ApplyBlueprintTool(projectService, projectId)]);

  const agentRunner = new AgentRunner(aiService);
  const styleService = new StyleService(styleRepository);
  const blockService = new BlockService(blockRepository, blockCompiler);
  const wireframeService = new WireframeService(new WireframeRepository(env.DB), blockService, styleRepository);
  const workspaceService = new WorkspaceService(projectService, wireframeService);
  const wireframeAgent = new WireframeAgent(
    agentRunner,
    blockService,
    styleService,
    (projectId, prompt) => new Toolbox([new DrawWireframeTool(wireframeService, projectId, prompt)]),
  );
  const siteAgent = new SiteAgent(
    agentRunner,
    blockService,
    projectService,
    (projectId, wireframe) => new Toolbox([new FillWireframeTool(projectService, projectId, wireframe)]),
  );

  return {
    aiController: new AiController(aiService),
    blockController: new BlockController(blockService),
    projectController: new ProjectController(projectService, wireframeService, workspaceService, siteAgent),
    styleController: new StyleController(styleService),
    wireframeController: new WireframeController(wireframeAgent, wireframeService, workspaceService),
    mcpController: new McpController(createMcpToolbox),
    previewController: new PreviewController(previewService, new PageRenderer(importMap)),
    developmentOnly: new DevelopmentOnlyMiddleware(env.ENVIRONMENT),
    localOrigin: new LocalOriginMiddleware(),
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
