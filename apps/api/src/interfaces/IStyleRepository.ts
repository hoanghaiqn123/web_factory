import type { Style } from "@web-factory/schema";

export interface IStyleRepository {
  findById(id: string): Promise<Style | undefined>;
  list(): Promise<Style[]>;
}
