import { useMutation, useQuery } from "@tanstack/react-query";
import type { GenerateRequestDto, GenerateResponseDto, ListModelsResponseDto } from "@web-factory/api/dtos";
import { request, send } from "./request";

const MODELS_STALE_TIME_MS = 5 * 60 * 1000;

export function useAiModels() {
  return useQuery({
    queryKey: ["ai", "models"],
    queryFn: () => request<ListModelsResponseDto>("/api/ai/models"),
    staleTime: MODELS_STALE_TIME_MS,
    retry: false,
  });
}

export function useGenerate() {
  return useMutation({
    mutationFn: (input: GenerateRequestDto) => send<GenerateResponseDto>("POST", "/api/ai/generate", input),
  });
}
