import type { GenerateRequestDto, ListModelsResponseDto } from "@web-factory/api/dtos";

type Providers = ListModelsResponseDto["providers"];

export type ModelChoice = Pick<GenerateRequestDto, "provider" | "model">;

/** Two providers may use the same model id, so the option value holds both. */
export function toOptionValue(choice: ModelChoice): string {
  return `${choice.provider}:${choice.model}`;
}

export function listChoices(providers: Providers): ModelChoice[] {
  return providers.flatMap(({ id, models }) => models.map((model) => ({ provider: id, model: model.id })));
}

/** Keeps the saved choice while it is still available, otherwise uses the first model. */
export function resolveChoice(saved: ModelChoice | null, choices: ModelChoice[]): ModelChoice | undefined {
  const match = saved && choices.find((choice) => toOptionValue(choice) === toOptionValue(saved));
  return match ?? choices[0];
}
