import type { AiModel, AiProviderId, AiRequest, AiResponse } from "../models/ai";

/** One AI vendor. Every vendor is used through this interface only. */
export interface IAiProvider {
  readonly id: AiProviderId;
  readonly name: string;
  listModels(): Promise<AiModel[]>;
  generate(request: AiRequest): Promise<AiResponse>;
}
