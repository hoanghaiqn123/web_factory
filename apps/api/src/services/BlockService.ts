import { parseBlockManifest } from "@web-factory/schema";
import { AppError } from "../errors/AppError";
import type { IBlockCompiler } from "../interfaces/IBlockCompiler";
import type { IBlockRepository } from "../interfaces/IBlockRepository";
import type { IBlockService } from "../interfaces/IBlockService";

export class BlockService implements IBlockService {
  constructor(
    private readonly blockRepository: IBlockRepository,
    private readonly blockCompiler: IBlockCompiler,
  ) {}

  async publish(manifest: unknown, source: string): Promise<string> {
    const result = parseBlockManifest(manifest);
    if (!result.ok) throw new AppError("invalid_block", 400, "Mô tả khối không hợp lệ.", { details: result.errors });

    const { id } = result.value;
    const compiled = await this.blockCompiler.compile(id, source);
    const isNew = await this.blockRepository.insert({ manifest: result.value, source, ...compiled });
    if (!isNew) throw new AppError("block_exists", 409, `Khối "${id}" đã có. Hãy tạo phiên bản mới.`);
    return id;
  }
}
