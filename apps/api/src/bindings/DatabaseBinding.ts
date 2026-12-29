import { WorkerEntrypoint } from "cloudflare:workers";
import type { IDatabase, SqlValue } from "@web-factory/blocks/contracts";
import type { Env } from "../Env";

/** Lets the Dynamic Worker of a project reach its own database. The project id is out of reach of its code. */
export class DatabaseBinding extends WorkerEntrypoint<Env, { projectId: string }> implements IDatabase {
  async query<Row>(sql: string, values: readonly SqlValue[] = []): Promise<Row[]> {
    const database = this.env.PROJECT_DATABASES.getByName(this.ctx.props.projectId);
    return (await database.query(sql, values)) as Row[];
  }
}
