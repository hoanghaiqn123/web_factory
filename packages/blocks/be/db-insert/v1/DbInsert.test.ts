import { beforeEach, describe, expect, it } from "vitest";
import { SqliteDatabase } from "../../../test/SqliteDatabase";
import DbInsert from "./DbInsert";

const PROPS = { table: "order", columns: ["email", "vip", "tags"] };

describe("DbInsert", () => {
  let db: SqliteDatabase;
  let block: DbInsert;

  beforeEach(async () => {
    db = new SqliteDatabase();
    block = new DbInsert(PROPS, { db });
    // Twice, because the runtime may repeat it.
    for (const sql of [...DbInsert.createSchema(PROPS), ...DbInsert.createSchema(PROPS)]) await db.query(sql);
  });

  it("saves the configured columns and returns the new id", async () => {
    expect(await block.input({ email: "a@example.com", vip: true, tags: ["x"], other: 1 })).toEqual({ result: { ok: true, id: 1 } });
    expect(await db.query('SELECT email, vip, tags FROM "order"')).toEqual([{ email: "a@example.com", vip: 1, tags: '["x"]' }]);
  });

  it("saves missing values as null and treats values as data, not SQL", async () => {
    const email = `'); DROP TABLE "order"; --`;
    await block.input({ email });
    expect(await db.query('SELECT email, vip FROM "order"')).toEqual([{ email, vip: null }]);
  });

  it("passes on database errors", async () => {
    await expect(new DbInsert({ ...PROPS, table: "missing" }, { db }).input({})).rejects.toThrow("no such table");
  });
});
