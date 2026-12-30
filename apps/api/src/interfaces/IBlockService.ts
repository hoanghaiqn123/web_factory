import type { BlockManifest, ManifestMap } from "@web-factory/schema";
import type { BlockKind } from "../models/Library";

export interface IBlockService {
  /** Checks, compiles and stores a new block version. Returns its id. */
  publish(manifest: unknown, source: string): Promise<string>;
  /** The latest version of each block, always in the same order. */
  list(kind: BlockKind): Promise<BlockManifest[]>;
  /** The blocks that exist, by id. */
  findManifests(ids: readonly string[]): Promise<ManifestMap>;
}
