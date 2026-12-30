import { useMutation, useMutationState, useQuery, useQueryClient } from "@tanstack/react-query";
import type { MutationStatus, QueryClient } from "@tanstack/react-query";
import type {
  AgentResponseDto,
  BuildSiteRequestDto,
  DrawWireframeRequestDto,
  ListStylesResponseDto,
  ProjectResponseDto,
  SaveWireframeRequestDto,
  SetStyleRequestDto,
} from "@web-factory/api/dtos";
import { request, send } from "./request";

type InProject<T> = T & { projectId: string };
type RunInputs = { draw: InProject<DrawWireframeRequestDto>; build: InProject<BuildSiteRequestDto> };

export type Run<Kind extends keyof RunInputs = keyof RunInputs> = {
  status: MutationStatus;
  startedAt: number;
  input: RunInputs[Kind];
  result: AgentResponseDto | undefined;
  error: Error | null;
};

const toProjectKey = (projectId: string) => ["projects", projectId];
/** Changes of one project wait for each other, so an older one never lands last. */
const toScope = (projectId: string) => ({ id: `project:${projectId}` });

function setProject(queryClient: QueryClient, projectId: string, change: (project: ProjectResponseDto) => ProjectResponseDto): void {
  queryClient.setQueryData<ProjectResponseDto>(toProjectKey(projectId), (project) => project && change(project));
}

export function useStyles() {
  return useQuery({ queryKey: ["styles"], queryFn: () => request<ListStylesResponseDto>("/api/styles"), retry: false });
}

export function useProject(projectId: string, isEnabled: boolean) {
  return useQuery({
    queryKey: toProjectKey(projectId),
    queryFn: () => request<ProjectResponseDto>(`/api/projects/${projectId}`),
    enabled: isEnabled,
    retry: false,
    // An answer from the server could undo a change that is still being saved.
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}

/** Asks the AI for a wireframe. */
export function useDrawWireframe() {
  return useRunMutation("draw", ({ projectId, ...input }) => send<AgentResponseDto>("POST", `/api/projects/${projectId}/wireframe`, input));
}

/** Asks the AI to assemble the wireframe that the user approved. */
export function useBuildSite() {
  return useRunMutation("build", ({ projectId, ...input }) => send<AgentResponseDto>("POST", `/api/projects/${projectId}/build`, input));
}

function useRunMutation<Kind extends keyof RunInputs>(kind: Kind, run: (input: RunInputs[Kind]) => Promise<AgentResponseDto>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: [kind],
    mutationFn: run,
    onSuccess: ({ project }, { projectId }) => {
      if (project) queryClient.setQueryData(toProjectKey(projectId), project);
    },
  });
}

/** The latest work of the AI on a project. It keeps running when the page that started it is gone. */
export function useRun<Kind extends keyof RunInputs>(kind: Kind, projectId: string): Run<Kind> | undefined {
  const runs = useMutationState({
    filters: { mutationKey: [kind], predicate: ({ state }) => (state.variables as RunInputs[Kind] | undefined)?.projectId === projectId },
    select: ({ state }) => ({
      status: state.status,
      startedAt: state.submittedAt,
      input: state.variables as RunInputs[Kind],
      result: state.data as AgentResponseDto | undefined,
      error: state.error,
    }),
  });
  return runs.at(-1);
}
export function hasFailed(run: Run | undefined): boolean {
  return run?.status === "error" || run?.result?.isSaved === false;
}

/** Shows a change at once and saves it in the background. */
export function useSaveWireframe(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    scope: toScope(projectId),
    mutationFn: (input: SaveWireframeRequestDto) => send<ProjectResponseDto>("PUT", `/api/projects/${projectId}/wireframe`, input),
    onMutate: ({ wireframe }) => setProject(queryClient, projectId, (project) => ({ ...project, wireframe })),
    onError: () => queryClient.invalidateQueries({ queryKey: toProjectKey(projectId) }),
  });
}

export function useSetStyle(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    scope: toScope(projectId),
    mutationFn: (input: SetStyleRequestDto) => send<ProjectResponseDto>("PUT", `/api/projects/${projectId}/style`, input),
    // The wireframe changes at once, so that its next change does not bring the old style back.
    onMutate: ({ style }) =>
      setProject(queryClient, projectId, (project) => ({ ...project, wireframe: project.wireframe && { ...project.wireframe, style } })),
    onSuccess: ({ style, site }) => setProject(queryClient, projectId, (project) => ({ ...project, style, site })),
    onError: () => queryClient.invalidateQueries({ queryKey: toProjectKey(projectId) }),
  });
}
