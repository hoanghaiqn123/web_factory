import type { AgentResult, BuildSiteRequest } from "../models/Agent";

export interface ISiteAgent {
  /** Assembles the blocks of an approved wireframe and saves the site. */
  build(request: BuildSiteRequest): Promise<AgentResult>;
}
