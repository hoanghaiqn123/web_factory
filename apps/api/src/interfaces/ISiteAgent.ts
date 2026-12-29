import type { BuildSiteRequest, BuildSiteResult } from "../models/Agent";

export interface ISiteAgent {
  build(request: BuildSiteRequest): Promise<BuildSiteResult>;
}
