import { z } from "zod";
import { AppError } from "../errors/AppError";

/** Reads the JSON body whatever its content type, and turns every mistake into a 400 response. */
export async function parseBody<T extends z.ZodType>(request: { json(): Promise<unknown> }, schema: T): Promise<z.output<T>> {
  return parseInput(await request.json().catch(() => undefined), schema);
}

export function parseInput<T extends z.ZodType>(input: unknown, schema: T): z.output<T> {
  const result = schema.safeParse(input);
  if (!result.success) throw new AppError("invalid_request", 400, z.prettifyError(result.error));
  return result.data;
}
