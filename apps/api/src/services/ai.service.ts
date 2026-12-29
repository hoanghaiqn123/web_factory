import { AppError } from "../errors/app.error";
import type { IAiProvider } from "../interfaces/ai-provider.interface";
import type { IAiService } from "../interfaces/ai-service.interface";
import type { AiProviderId, AiProviderModels, AiRequest, AiResponse } from "../models/ai";

export class AiService implements IAiService {
  /** @param providers Only the providers that have an API key. */
  constructor(private readonly providers: readonly IAiProvider[]) {}

  listModels(): Promise<AiProviderModels[]> {
    return Promise.all(this.providers.map((provider) => this.loadModels(provider)));
  }

  async generate(providerId: AiProviderId, request: AiRequest): Promise<AiResponse> {
    const provider = this.providers.find(({ id }) => id === providerId);
    if (!provider) {
      throw new AppError("ai_not_configured", 400, `Chưa có API key cho nhà cung cấp "${providerId}".`);
    }

    const response = await provider.generate(request);
    console.log(JSON.stringify({ event: "ai_usage", provider: providerId, model: request.model, ...response.usage }));
    return response;
  }

  /** One broken provider must not hide the models of the others. */
  private async loadModels(provider: IAiProvider): Promise<AiProviderModels> {
    const { id, name } = provider;
    try {
      return { id, name, models: await provider.listModels() };
    } catch (error) {
      console.error(`Could not list models of ${name}`, error);
      return { id, name, models: [], error: error instanceof AppError ? error.message : "Lỗi không xác định." };
    }
  }
}
