import { z } from "zod";

/** Safe to use as a table or column name in SQL. */
const IDENTIFIER = /^[a-z][a-z0-9_]{0,62}$/;
const PROPERTY_NAME = /^[a-zA-Z][a-zA-Z0-9]*$/;

export type ObjectType = {
  type: "object";
  /** An empty map means "any object". */
  properties: Record<string, ValueType>;
  required?: string[] | undefined;
};

/** Describes a prop or a port. A small subset of JSON Schema, so models already know the syntax. */
export type ValueType = { description?: string | undefined; default?: unknown } & (
  | { type: "string"; enum?: string[] | undefined; format?: "identifier" | undefined }
  | { type: "number" | "integer"; minimum?: number | undefined; maximum?: number | undefined }
  | { type: "boolean" }
  | { type: "array"; items: ValueType; minItems?: number | undefined }
  | ObjectType
);

const common = { description: z.string().max(120).optional(), default: z.unknown().optional() };

export const valueTypeSchema: z.ZodType<ValueType> = z.lazy(() =>
  z.discriminatedUnion("type", [
    z.strictObject({
      ...common,
      type: z.literal("string"),
      enum: z.array(z.string()).min(1).optional(),
      format: z.literal("identifier").optional(),
    }),
    z.strictObject({
      ...common,
      type: z.enum(["number", "integer"]),
      minimum: z.number().optional(),
      maximum: z.number().optional(),
    }),
    z.strictObject({ ...common, type: z.literal("boolean") }),
    z.strictObject({
      ...common,
      type: z.literal("array"),
      items: valueTypeSchema,
      minItems: z.int().positive().optional(),
    }),
    objectTypeSchema.extend(common),
  ]),
);

export const objectTypeSchema = z.strictObject({
  type: z.literal("object"),
  properties: z.record(z.string().regex(PROPERTY_NAME), valueTypeSchema),
  required: z.array(z.string()).optional(),
});

/** Builds a validator for values of this type. Parsing also fills in defaults. */
export function toValidator(type: ValueType): z.ZodType {
  const validator = baseValidator(type);
  return type.default === undefined ? validator : validator.prefault(type.default);
}

function baseValidator(type: ValueType): z.ZodType {
  switch (type.type) {
    case "string":
      if (type.enum) return z.enum(type.enum);
      if (type.format) return z.string().regex(IDENTIFIER, 'Must look like "order_items"');
      return z.string();
    case "number":
    case "integer": {
      const number = type.type === "integer" ? z.int() : z.number();
      return number.min(type.minimum ?? -Infinity).max(type.maximum ?? Infinity);
    }
    case "boolean":
      return z.boolean();
    case "array":
      return z.array(toValidator(type.items)).min(type.minItems ?? 0);
    case "object":
      return objectValidator(type);
  }
}

function objectValidator({ properties, required = [] }: ObjectType): z.ZodType {
  const entries = Object.entries(properties);
  if (entries.length === 0) return z.record(z.string(), z.unknown());
  return z.strictObject(
    Object.fromEntries(
      entries.map(([name, property]) => {
        const validator = toValidator(property);
        const isOptional = !required.includes(name) && property.default === undefined;
        return [name, isOptional ? validator.optional() : validator];
      }),
    ),
  );
}

/** Explains why a value of type `from` cannot be sent to a port of type `to`. Returns undefined when it can. */
export function findTypeMismatch(from: ValueType, to: ValueType, path = "value"): string | undefined {
  if (from.type !== to.type && !(from.type === "integer" && to.type === "number")) {
    return `${path} is ${from.type} but must be ${to.type}`;
  }
  if (from.type === "string" && to.type === "string" && to.enum) {
    const allowed = to.enum;
    const isSubset = from.enum?.every((value) => allowed.includes(value)) ?? false;
    return isSubset ? undefined : `${path} must be one of: ${allowed.join(", ")}`;
  }
  if (from.type === "array" && to.type === "array") return findTypeMismatch(from.items, to.items, `${path}[]`);
  if (from.type === "object" && to.type === "object") return findPropertyMismatch(from, to, path);
  return undefined;
}

function findPropertyMismatch(from: ObjectType, to: ObjectType, path: string): string | undefined {
  const sent = new Map(Object.entries(from.properties));
  for (const [name, target] of Object.entries(to.properties)) {
    const source = sent.get(name);
    const isRequired = to.required?.includes(name) ?? false;
    if (isRequired && !(source && from.required?.includes(name))) return `${path}.${name} is required but may be missing`;
    const mismatch = source && findTypeMismatch(source, target, `${path}.${name}`);
    if (mismatch) return mismatch;
  }
  return undefined;
}
