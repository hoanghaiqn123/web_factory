import type { SchemaError } from "@web-factory/schema";
import type { IStyleRepository } from "../interfaces/IStyleRepository";

/** Names the styles that exist, so an agent can fix a wrong id on its next turn. */
export async function findStyleErrors(styleRepository: IStyleRepository, id: string | undefined): Promise<SchemaError[]> {
  if (!id || (await styleRepository.findById(id))) return [];
  const styles = await styleRepository.list();
  return [{ path: "style", message: `There is no style "${id}". Available: ${styles.map((style) => style.id).join(", ")}` }];
}
