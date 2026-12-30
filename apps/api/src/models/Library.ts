import type { CompiledBlock } from "@web-factory/compiler";
import type { BlockManifest, Blueprint, Style } from "@web-factory/schema";

/** FE blocks are the sections of a page. BE blocks work behind it. */
export type BlockKind = "fe" | "be";

/** A block as the runtime uses it. The source is only read when code is exported. */
export type LibraryBlock = CompiledBlock & { manifest: BlockManifest };
export type NewLibraryBlock = LibraryBlock & { source: string };

export type Project = {
  id: string;
  blueprint: Blueprint;
  /** Missing when the blueprint has none, or one that is gone. */
  style?: Style | undefined;
  /** Every block the blueprint uses, by block id such as "fe.hero@1". */
  library: ReadonlyMap<string, LibraryBlock>;
};
