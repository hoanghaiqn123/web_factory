import type { LibraryBlock, NewLibraryBlock } from "../models/Library";

export interface IBlockRepository {
  /** Returns false when this version already exists. Published versions never change. */
  insert(block: NewLibraryBlock): Promise<boolean>;
  findByIds(ids: readonly string[]): Promise<LibraryBlock[]>;
}
