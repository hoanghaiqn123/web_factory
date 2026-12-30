import type { AgentResult, AgentTask } from "../models/Agent";

export interface IAgentRunner {
  /** Lets a model call tools until one saves its result, or until the turns run out. */
  run(task: AgentTask): Promise<AgentResult>;
}
