import type { IBlockRepository } from "../src/interfaces/IBlockRepository";
import type { LibraryBlock, NewLibraryBlock } from "../src/models/Library";

export class FakeBlockRepository implements IBlockRepository {
  readonly blocks = new Map<string, LibraryBlock>();

  constructor(blocks: LibraryBlock[] = []) {
    for (const block of blocks) this.blocks.set(block.manifest.id, block);
  }

  async insert(block: NewLibraryBlock): Promise<boolean> {
    if (this.blocks.has(block.manifest.id)) return false;
    this.blocks.set(block.manifest.id, block);
    return true;
  }

  async findByIds(ids: readonly string[]): Promise<LibraryBlock[]> {
    return ids.flatMap((id) => this.blocks.get(id) ?? []);
  }
}
