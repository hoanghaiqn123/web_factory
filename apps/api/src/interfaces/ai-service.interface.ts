import type { AiProviderId, AiProviderModels, AiRequest, AiResponse } from "../models/ai";

export interface IAiService {
  listModels(): Promise<AiProviderModels[]>;
  generate(providerId: AiProviderId, request: AiRequest): Promise<AiResponse>;
}
