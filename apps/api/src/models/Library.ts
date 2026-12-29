import type { CompiledBlock } from "@web-factory/compiler";
import type { BlockManifest, Blueprint } from "@web-factory/schema";

/** A block as the runtime uses it. The source is only read when code is exported. */
export type LibraryBlock = CompiledBlock & { manifest: BlockManifest };
export type NewLibraryBlock = LibraryBlock & { source: string };

export type Project = {
  id: string;
  blueprint: Blueprint;
  /** Every block the blueprint uses, by block id such as "fe.hero@1". */
  library: ReadonlyMap<string, LibraryBlock>;
};
