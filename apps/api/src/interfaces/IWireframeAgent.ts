import type { AgentResult, DrawWireframeRequest } from "../models/Agent";

export interface IWireframeAgent {
  /** Proposes and saves the wireframe of a site. */
  draw(request: DrawWireframeRequest): Promise<AgentResult>;
}
