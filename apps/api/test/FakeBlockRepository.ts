import type { BlockManifest } from "@web-factory/schema";
import type { IBlockRepository } from "../src/interfaces/IBlockRepository";
import type { BlockKind, LibraryBlock, NewLibraryBlock } from "../src/models/Library";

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

  async list(kind: BlockKind, limit: number): Promise<BlockManifest[]> {
    const manifests = [...this.blocks.values()].map(({ manifest }) => manifest);
    return manifests.filter(({ id }) => id.startsWith(`${kind}.`)).slice(0, limit);
  }

  /** The real search is SQL, so the integration test covers it. */
  async search(_words: readonly string[], limit: number): Promise<BlockManifest[]> {
    return [...this.blocks.values()].slice(0, limit).map(({ manifest }) => manifest);
  }
}
