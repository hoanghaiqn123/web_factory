export type SqlValue = string | number | null;

/** SQLite. Backed by a Durable Object on Web Factory and by D1 in exported code. */
export interface IDatabase {
  query<Row = Record<string, SqlValue>>(sql: string, values?: readonly SqlValue[]): Promise<Row[]>;
}
