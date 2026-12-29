import type { z } from "zod";

/** One problem an agent can fix on its next turn. Messages are in English because models read them, not users. */
export type SchemaError = { path: string; message: string };

export type CheckResult<T> = { ok: true; value: T } | { ok: false; errors: SchemaError[] };

export function toSchemaErrors(error: z.ZodError, prefix: readonly string[] = []): SchemaError[] {
  return error.issues.map(({ path, message }) => ({ path: [...prefix, ...path.map(String)].join("."), message }));
}
