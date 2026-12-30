import { useMutation, useMutationState, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  BuildSiteRequestDto,
  BuildSiteResponseDto,
  ListStylesResponseDto,
  ProjectResponseDto,
  SetStyleRequestDto,
} from "@web-factory/api/dtos";
import { request, send } from "./request";

type BuildInput = BuildSiteRequestDto & { projectId: string };

const BUILD_KEY = ["build"];
const toProjectKey = (projectId: string) => ["projects", projectId];

export function useStyles() {
  return useQuery({ queryKey: ["styles"], queryFn: () => request<ListStylesResponseDto>("/api/styles"), retry: false });
}

export function useProject(projectId: string, isEnabled: boolean) {
  return useQuery({
    queryKey: toProjectKey(projectId),
    queryFn: () => request<ProjectResponseDto>(`/api/projects/${projectId}`),
    enabled: isEnabled,
    retry: false,
  });
}

export function useBuildSite() {
  return useMutation({
    mutationKey: BUILD_KEY,
    mutationFn: ({ projectId, ...input }: BuildInput) =>
      send<BuildSiteResponseDto>("POST", `/api/projects/${projectId}/build`, input),
  });
}

/** The latest build of a project. It keeps running when the page that started it is gone. */
export function useBuild(projectId: string) {
  const builds = useMutationState({
    filters: { mutationKey: BUILD_KEY, predicate: ({ state }) => (state.variables as BuildInput | undefined)?.projectId === projectId },
    select: ({ state }) => ({
      status: state.status,
      input: state.variables as BuildInput,
      result: state.data as BuildSiteResponseDto | undefined,
      error: state.error,
    }),
  });
  return builds.at(-1);
}

export function useSetStyle(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: SetStyleRequestDto) => send<ProjectResponseDto>("PUT", `/api/projects/${projectId}/style`, input),
    onSuccess: (project) => queryClient.setQueryData(toProjectKey(projectId), project),
  });
}
