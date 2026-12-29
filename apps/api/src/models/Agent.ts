import type { AiProviderId, AiUsage } from "./Ai";

export type BuildSiteRequest = { projectId: string; provider: AiProviderId; model: string; prompt: string };

export type BuildSiteResult = {
  isSaved: boolean;
  /** What the agent wants to tell the user, such as a part the library cannot do. */
  message?: string | undefined;
  /** Number of model calls. */
  turns: number;
  usage: AiUsage;
};
