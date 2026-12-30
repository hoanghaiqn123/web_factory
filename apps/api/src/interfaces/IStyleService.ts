import type { Style } from "@web-factory/schema";

export interface IStyleService {
  list(): Promise<Style[]>;
}
