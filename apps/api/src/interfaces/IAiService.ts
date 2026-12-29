import type { AiProviderId, AiProviderModels, AiRequest, AiResponse } from "../models/Ai";

export interface IAiService {
  listModels(): Promise<AiProviderModels[]>;
  generate(providerId: AiProviderId, request: AiRequest): Promise<AiResponse>;
}
