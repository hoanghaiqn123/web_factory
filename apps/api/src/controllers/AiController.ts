import type { Context } from "hono";
import { generateRequestSchema } from "../dtos/AiDto";
import type { GenerateResponseDto, ListModelsResponseDto } from "../dtos/AiDto";
import { parseBody } from "../dtos/ParseInput";
import type { IAiController } from "../interfaces/IAiController";
import type { IAiService } from "../interfaces/IAiService";

export class AiController implements IAiController {
  constructor(private readonly aiService: IAiService) {}

  async listModels(context: Context): Promise<Response> {
    const body: ListModelsResponseDto = { providers: await this.aiService.listModels() };
    return context.json(body);
  }

  async generate(context: Context): Promise<Response> {
    const { provider, ...request } = await parseBody(context.req, generateRequestSchema);
    const { text, stopReason, usage } = await this.aiService.generate(provider, request);
    const body: GenerateResponseDto = { text, stopReason, usage };
    return context.json(body);
  }
}
