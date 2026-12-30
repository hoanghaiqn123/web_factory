import type { Style } from "@web-factory/schema";
import type { IStyleRepository } from "../src/interfaces/IStyleRepository";
import { STYLE } from "./LibraryFixtures";

export class FakeStyleRepository implements IStyleRepository {
  constructor(private readonly styles: Style[] = [STYLE]) {}

  async findById(id: string): Promise<Style | undefined> {
    return this.styles.find((style) => style.id === id);
  }

  async list(): Promise<Style[]> {
    return this.styles;
  }
}
