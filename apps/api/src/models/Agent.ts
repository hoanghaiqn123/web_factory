import type { Wireframe } from "@web-factory/schema";
import type { IToolbox } from "../interfaces/IToolbox";
import type { AiProviderId, AiUsage } from "./Ai";

type AgentRequest = { projectId: string; provider: AiProviderId; model: string; prompt: string };
export type DrawWireframeRequest = AgentRequest;
export type BuildSiteRequest = AgentRequest & { wireframe: Wireframe };

export type AgentTask = Pick<AgentRequest, "provider" | "model"> & {
  /** The same for every request where possible, so vendors can cache it. */
  system: string;
  content: string;
  toolbox: IToolbox;
  maxTurns: number;
};

export type AgentResult = {
  isSaved: boolean;
  /** What the agent wants to tell the user, such as a part the library cannot do. */
  message?: string | undefined;
  /** Number of model calls. */
  turns: number;
  usage: AiUsage;
};
