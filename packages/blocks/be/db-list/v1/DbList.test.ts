import { beforeEach, describe, expect, it } from "vitest";
import { SqliteDatabase } from "../../../test/SqliteDatabase";
import DbList from "./DbList";

const PROPS = { table: "order", columns: ["guest"], order: "newest" as const, limit: 2 };

describe("DbList", () => {
  let db: SqliteDatabase;

  beforeEach(async () => {
    db = new SqliteDatabase();
    await db.query('CREATE TABLE "order" (id INTEGER PRIMARY KEY, guest, email)');
    for (const guest of ["An", "Bình", "Chi"]) await db.query('INSERT INTO "order" (guest, email) VALUES (?, ?)', [guest, "a@example.com"]);
  });

  it("returns only the chosen columns, in order and up to the limit", async () => {
    expect(await new DbList(PROPS, { db }).input()).toEqual({ result: { rows: [{ guest: "Chi" }, { guest: "Bình" }] } });
    expect(await new DbList({ ...PROPS, order: "oldest", limit: 1 }, { db }).input()).toEqual({ result: { rows: [{ guest: "An" }] } });
  });

  it("passes on an unknown table or column", async () => {
    await expect(new DbList({ ...PROPS, table: "missing" }, { db }).input()).rejects.toThrow("no such table");
    await expect(new DbList({ ...PROPS, columns: ["missing"] }, { db }).input()).rejects.toThrow("no such column");
  });
});
