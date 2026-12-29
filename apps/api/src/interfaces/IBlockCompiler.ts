import type { CompiledBlock } from "@web-factory/compiler";

export interface IBlockCompiler {
  compile(id: string, source: string): Promise<CompiledBlock>;
}
