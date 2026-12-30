import type { SchemaError } from "@web-factory/schema";
import type { ToolResult } from "../models/Tool";

type SaveReport = { event: string; projectId: string; errors: SchemaError[]; note: string | undefined };

/** Tells a model whether its work was saved, or what to fix. */
export function reportSave({ event, projectId, errors, note }: SaveReport): ToolResult {
  if (errors.length === 0) return { text: "ok", saved: { note } };
  // Shows which rules models break most, because each mistake costs a turn.
  console.log(JSON.stringify({ event, projectId, errors }));
  return { text: errors.map(({ path, message }) => `${path}: ${message}`).join("\n"), isError: true };
}
