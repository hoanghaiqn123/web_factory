import { create } from "zustand";
import { persist } from "zustand/middleware";

const MAX_PROJECTS = 30;

export type RecentProject = { id: string; prompt: string };

type RecentProjectsState = { projects: RecentProject[]; add: (project: RecentProject) => void };

/** The projects started in this browser, newest first. The projects themselves are on the server. */
export const useRecentProjects = create<RecentProjectsState>()(
  persist((set) => ({ projects: [], add: (project) => set(({ projects }) => ({ projects: [project, ...projects].slice(0, MAX_PROJECTS) })) }), {
    name: "web-factory:projects",
  }),
);
