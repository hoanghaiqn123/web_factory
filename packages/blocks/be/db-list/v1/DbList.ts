import type { BackendBlock, BlockServices } from "@web-factory/blocks/contracts";

type Props = { table: string; columns: string[]; order: "newest" | "oldest"; limit: number };
type In = { input: unknown };
type Out = { result: { rows: Record<string, unknown>[] } };

/** Names go into the SQL text, so the manifest only allows identifiers. */
export default class DbList implements BackendBlock<In, Out> {
  constructor(
    private readonly props: Props,
    private readonly services: BlockServices,
  ) {}

  async input(): Promise<Out> {
    const { table, columns, order, limit } = this.props;
    // With the table in front, an unknown column is an error. Alone, SQLite would read it as a text.
    const names = columns.map((column) => `"${table}"."${column}"`).join(", ");
    const direction = order === "newest" ? "DESC" : "ASC";
    const rows = await this.services.db.query(`SELECT ${names} FROM "${table}" ORDER BY id ${direction} LIMIT ?`, [limit]);
    return { result: { rows } };
  }
}
