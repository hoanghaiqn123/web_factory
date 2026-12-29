import type {
  ErrorResponseDto,
  GenerateRequestDto,
  GenerateResponseDto,
  ListModelsResponseDto,
} from "@web-factory/api/dtos";
import { useMutation, useQuery } from "@tanstack/react-query";

const MODELS_STALE_TIME_MS = 5 * 60 * 1000;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, init);
  if (!response.ok) {
    // The body is not JSON when the API server itself is down.
    const body = (await response.json().catch(() => undefined)) as ErrorResponseDto | undefined;
    throw new Error(body?.error.message ?? "Không kết nối được tới máy chủ API.");
  }
  return (await response.json()) as T;
}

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
    mutationFn: (input: GenerateRequestDto) =>
      request<GenerateResponseDto>("/api/ai/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(input),
      }),
  });
}
