import type { Project } from "./Library";
import type { ProjectWireframe } from "./Wireframe";

/** Everything a person works on in one project. At least one of the two parts exists. */
export type Workspace = {
  /** Missing for sites made without the app, such as through MCP. */
  draft?: ProjectWireframe | undefined;
  /** Missing until the wireframe is approved and assembled. */
  site?: (Pick<Project, "blueprint"> & { publicColumns: string[] }) | undefined;
};
