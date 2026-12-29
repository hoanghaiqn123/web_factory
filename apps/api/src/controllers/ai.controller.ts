import type { Context } from "hono";
import { z } from "zod";
import { generateRequestSchema } from "../dtos/ai.dto";
import type { GenerateResponseDto, ListModelsResponseDto } from "../dtos/ai.dto";
import { AppError } from "../errors/app.error";
import type { IAiController } from "../interfaces/ai-controller.interface";
import type { IAiService } from "../interfaces/ai-service.interface";

export class AiController implements IAiController {
  constructor(private readonly aiService: IAiService) {}

  async listModels(context: Context): Promise<Response> {
    const body: ListModelsResponseDto = { providers: await this.aiService.listModels() };
    return context.json(body);
  }

  async generate(context: Context): Promise<Response> {
    const input = generateRequestSchema.safeParse(await context.req.json().catch(() => undefined));
    if (!input.success) {
      throw new AppError("invalid_request", 400, z.prettifyError(input.error));
    }

    const { provider, ...request } = input.data;
    const body: GenerateResponseDto = await this.aiService.generate(provider, request);
    return context.json(body);
  }
}
