import type { Context } from "hono";
import { publishBlockSchema } from "../dtos/LibraryDto";
import type { ListBlocksResponseDto } from "../dtos/LibraryDto";
import { parseBody } from "../dtos/ParseInput";
import type { IBlockController } from "../interfaces/IBlockController";
import type { IBlockService } from "../interfaces/IBlockService";

export class BlockController implements IBlockController {
  constructor(private readonly blockService: IBlockService) {}

  async publish(context: Context): Promise<Response> {
    const { manifest, source } = await parseBody(context.req, publishBlockSchema);
    return context.json({ id: await this.blockService.publish(manifest, source) }, 201);
  }

  async list(context: Context): Promise<Response> {
    const manifests = await this.blockService.list("fe");
    const body: ListBlocksResponseDto = { blocks: manifests.map(({ id, description }) => ({ id, description })) };
    return context.json(body);
  }
}
