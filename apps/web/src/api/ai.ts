import type {
  BuildSiteRequestDto,
  BuildSiteResponseDto,
  ErrorResponseDto,
  GenerateRequestDto,
  GenerateResponseDto,
  ListModelsResponseDto,
  ListStylesResponseDto,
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

function post<T>(path: string, body: unknown): Promise<T> {
  return request(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
}

export function useAiModels() {
  return useQuery({
    queryKey: ["ai", "models"],
    queryFn: () => request<ListModelsResponseDto>("/api/ai/models"),
    staleTime: MODELS_STALE_TIME_MS,
    retry: false,
  });
}

export function useStyles() {
  return useQuery({ queryKey: ["styles"], queryFn: () => request<ListStylesResponseDto>("/api/styles"), retry: false });
}

export function useBuildSite() {
  return useMutation({
    // Every request makes a new site, so an earlier one is never replaced.
    mutationFn: (input: BuildSiteRequestDto) =>
      post<BuildSiteResponseDto>(`/api/projects/site-${crypto.randomUUID().slice(0, 8)}/build`, input),
  });
}

export function useGenerate() {
  return useMutation({
    mutationFn: (input: GenerateRequestDto) => post<GenerateResponseDto>("/api/ai/generate", input),
  });
}
