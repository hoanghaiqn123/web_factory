import { compileBackendBlock, compileFrontendBlock } from "@web-factory/compiler";
import type { CompiledBlock } from "@web-factory/compiler";
import { AppError } from "../errors/AppError";
import type { IBlockCompiler } from "../interfaces/IBlockCompiler";

export class BlockCompiler implements IBlockCompiler {
  constructor(private readonly sharedModules: ReadonlySet<string>) {}

  async compile(id: string, source: string): Promise<CompiledBlock> {
    try {
      return await (id.startsWith("fe.")
        ? compileFrontendBlock(id, source, this.sharedModules)
        : compileBackendBlock(id, source));
    } catch (error) {
      // The message holds the line and column, which an agent needs to fix the code.
      throw new AppError("invalid_block", 400, error instanceof Error ? error.message : String(error), { cause: error });
    }
  }
}
