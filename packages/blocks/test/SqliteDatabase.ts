import { DatabaseSync } from "node:sqlite";
import type { IDatabase, SqlValue } from "../contracts";

/** A real SQLite database in memory, because most mistakes in these blocks are in the SQL. */
export class SqliteDatabase implements IDatabase {
  private readonly database = new DatabaseSync(":memory:");

  async query<Row>(sql: string, values: readonly SqlValue[] = []): Promise<Row[]> {
    return this.database.prepare(sql).all(...values) as Row[];
  }
}
