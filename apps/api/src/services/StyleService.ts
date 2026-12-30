import type { Style } from "@web-factory/schema";
import type { IStyleRepository } from "../interfaces/IStyleRepository";
import type { IStyleService } from "../interfaces/IStyleService";

export class StyleService implements IStyleService {
  constructor(private readonly styleRepository: IStyleRepository) {}

  list(): Promise<Style[]> {
    return this.styleRepository.list();
  }
}
