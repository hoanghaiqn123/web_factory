import type { BackendBlock, BlockServices, SqlValue } from "@web-factory/blocks/contracts";

type Props = { table: string; columns: string[] };
type In = { input: Record<string, unknown> };
type Out = { result: { ok: boolean; id: number } };

/** Names go into the SQL text, so the manifest only allows identifiers. Values are always bound. */
export default class DbInsert implements BackendBlock<In, Out> {
  static createSchema({ table, columns }: Props): string[] {
    const definitions = [
      "id INTEGER PRIMARY KEY",
      "created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP",
      ...columns.map(quote),
    ];
    return [`CREATE TABLE IF NOT EXISTS ${quote(table)} (${definitions.join(", ")})`];
  }

  constructor(
    private readonly props: Props,
    private readonly services: BlockServices,
  ) {}

  async input(data: Record<string, unknown>): Promise<Out> {
    const { table, columns } = this.props;
    const slots = columns.map(() => "?").join(", ");
    const [row] = await this.services.db.query<{ id: number }>(
      `INSERT INTO ${quote(table)} (${columns.map(quote).join(", ")}) VALUES (${slots}) RETURNING id`,
      columns.map((column) => toSqlValue(data[column])),
    );
    if (!row) throw new Error("The database returned no row.");
    return { result: { ok: true, id: row.id } };
  }
}

function quote(name: string): string {
  return `"${name}"`;
}

function toSqlValue(value: unknown): SqlValue {
  if (value === undefined || value === null) return null;
  if (typeof value === "string" || typeof value === "number") return value;
  if (typeof value === "boolean") return Number(value);
  return JSON.stringify(value);
}
