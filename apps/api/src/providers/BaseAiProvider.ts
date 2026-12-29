import type { IAiErrorMapper } from "../interfaces/IAiErrorMapper";
import type { IAiProvider } from "../interfaces/IAiProvider";
import type { AiModel, AiProviderId, AiRequest, AiResponse } from "../models/Ai";

/** Holds what every vendor shares. A vendor only writes how to call its own API. */
export abstract class BaseAiProvider implements IAiProvider {
  abstract readonly id: AiProviderId;
  abstract readonly name: string;

  constructor(private readonly errorMapper: IAiErrorMapper) {}

  listModels(): Promise<AiModel[]> {
    return this.withMappedErrors(() => this.fetchModels());
  }

  generate(request: AiRequest): Promise<AiResponse> {
    return this.withMappedErrors(() => this.requestAnswer(request));
  }

  protected abstract fetchModels(): Promise<AiModel[]>;
  protected abstract requestAnswer(request: AiRequest): Promise<AiResponse>;

  private async withMappedErrors<T>(call: () => Promise<T>): Promise<T> {
    try {
      return await call();
    } catch (error) {
      throw this.errorMapper.toAppError(this.name, error);
    }
  }
}
