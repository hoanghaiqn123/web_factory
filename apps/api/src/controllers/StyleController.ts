import type { Context } from "hono";
import type { ListStylesResponseDto } from "../dtos/StyleDto";
import type { IStyleController } from "../interfaces/IStyleController";
import type { IStyleService } from "../interfaces/IStyleService";

export class StyleController implements IStyleController {
  constructor(private readonly styleService: IStyleService) {}

  async list(context: Context): Promise<Response> {
    const body: ListStylesResponseDto = { styles: await this.styleService.list() };
    return context.json(body);
  }
}
