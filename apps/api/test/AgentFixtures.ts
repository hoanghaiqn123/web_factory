import type { IBlockCompiler } from "../src/interfaces/IBlockCompiler";
import { BlockService } from "../src/services/BlockService";
import { ProjectService } from "../src/services/ProjectService";
import { WireframeService } from "../src/services/WireframeService";
import { FakeBlockRepository } from "./FakeBlockRepository";
import { FakeProjectRepository } from "./FakeProjectRepository";
import { FakeStyleRepository } from "./FakeStyleRepository";
import { FakeWireframeRepository } from "./FakeWireframeRepository";
import { LIBRARY } from "./LibraryFixtures";

const NO_COMPILER: IBlockCompiler = { compile: () => Promise.reject(new Error("Not used here.")) };

/** Real services on top of fake repositories. */
export function createServices() {
  const projects = new FakeProjectRepository();
  const wireframes = new FakeWireframeRepository();
  const blocks = new FakeBlockRepository(LIBRARY);
  const styles = new FakeStyleRepository();
  const blockService = new BlockService(blocks, NO_COMPILER);
  return {
    projects,
    wireframes,
    blockService,
    projectService: new ProjectService(projects, blocks, styles),
    wireframeService: new WireframeService(wireframes, blockService, styles),
  };
}
