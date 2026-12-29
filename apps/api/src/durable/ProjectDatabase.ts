import { DurableObject } from "cloudflare:workers";
import type { IDatabase, SqlValue } from "@web-factory/blocks/contracts";
import type { Env } from "../Env";

/** The database of one project while it runs on Web Factory. */
export class ProjectDatabase extends DurableObject<Env> implements IDatabase {
  async query<Row>(sql: string, values: readonly SqlValue[] = []): Promise<Row[]> {
    return this.ctx.storage.sql.exec(sql, ...values).toArray() as Row[];
  }
}
