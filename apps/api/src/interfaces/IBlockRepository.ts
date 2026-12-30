import type { BlockManifest } from "@web-factory/schema";
import type { BlockKind, LibraryBlock, NewLibraryBlock } from "../models/Library";

export interface IBlockRepository {
  /** Returns false when this version already exists. Published versions never change. */
  insert(block: NewLibraryBlock): Promise<boolean>;
  findByIds(ids: readonly string[]): Promise<LibraryBlock[]>;
  /** The latest version of each block, by id. */
  list(kind: BlockKind, limit: number): Promise<BlockManifest[]>;
  /** The latest version of each block, best matches first, then the others up to the limit. */
  search(words: readonly string[], limit: number): Promise<BlockManifest[]>;
}
