import { z } from "zod";
import { toHandlerName } from "./Names";
import { toSchemaErrors } from "./SchemaError";
import type { CheckResult, SchemaError } from "./SchemaError";
import { objectTypeSchema, toValidator, valueTypeSchema } from "./ValueType";
import type { ValueType } from "./ValueType";

export const blockIdSchema = z
  .string()
  .regex(/^(fe|be)\.[a-z][a-z0-9-]*@[1-9]\d*$/, 'Block id must look like "fe.hero@1" or "be.db-insert@1"');

export const permissionSchema = z.enum(["db", "network", "auth", "payment", "personal-data"]);
export type Permission = z.infer<typeof permissionSchema>;

const portsSchema = z.record(z.string().regex(/^[a-zA-Z][a-zA-Z0-9]*$/), valueTypeSchema);

/** Lets code refuse a site that shows personal data to every visitor. Models cannot be trusted with this. */
const privacySchema = z.strictObject({
  /** Names of sent values that are always personal, such as "email". */
  personal: z.array(z.string()).optional(),
  /** Prop with the fields of a form. Those with a type in PERSONAL_FIELD_TYPES are personal. */
  fieldsProp: z.string().optional(),
  /** Prop with the columns that every visitor can see. */
  publicProp: z.string().optional(),
});

/** Everything an agent may know about a block. The source code is stored next to it, never inside it. */
export const blockManifestSchema = z.strictObject({
  id: blockIdSchema,
  description: z.string().trim().min(1).max(200),
  props: objectTypeSchema,
  ports: z.strictObject({ in: portsSchema, out: portsSchema }),
  permissions: z.array(permissionSchema),
  privacy: privacySchema.optional(),
});
export type BlockManifest = z.infer<typeof blockManifestSchema>;

export function parseBlockManifest(input: unknown): CheckResult<BlockManifest> {
  const result = blockManifestSchema.safeParse(input);
  if (!result.success) return { ok: false, errors: toSchemaErrors(result.error) };

  const { props, ports, privacy } = result.data;
  const errors = [
    ...findTypeErrors(props, "props"),
    ...findNameClashes(result.data),
    ...[privacy?.fieldsProp, privacy?.publicProp]
      .filter((name) => name !== undefined && !Object.hasOwn(props.properties, name))
      .map((name) => ({ path: "privacy", message: `"${name}" is not in props` })),
    ...Object.entries(ports.in).flatMap(([name, type]) => findTypeErrors(type, `ports.in.${name}`)),
    ...Object.entries(ports.out).flatMap(([name, type]) => findTypeErrors(type, `ports.out.${name}`)),
  ];
  return errors.length > 0 ? { ok: false, errors } : { ok: true, value: result.data };
}

/** An FE block receives its props, in ports and out ports together as React props, so names must differ. */
function findNameClashes({ id, props, ports }: BlockManifest): SchemaError[] {
  if (!id.startsWith("fe.")) return [];
  const portNames = [...Object.keys(ports.in), ...Object.keys(ports.out).map(toHandlerName)];
  return portNames
    .filter((name, index) => Object.hasOwn(props.properties, name) || portNames.indexOf(name) !== index)
    .map((name) => ({ path: "ports", message: `React prop "${name}" is used twice. Rename the port or the prop` }));
}

/** Finds rules the structure alone cannot express: defaults that do not fit, and required names that do not exist. */
function findTypeErrors(type: ValueType, path: string): SchemaError[] {
  const errors: SchemaError[] = [];
  if (type.default !== undefined) {
    const result = toValidator(type).safeParse(type.default);
    if (!result.success) errors.push(...toSchemaErrors(result.error, [path, "default"]));
  }
  if (type.type === "array") errors.push(...findTypeErrors(type.items, `${path}.items`));
  if (type.type === "object") {
    for (const name of type.required ?? []) {
      if (!Object.hasOwn(type.properties, name)) {
        errors.push({ path: `${path}.required`, message: `"${name}" is not in properties` });
      }
    }
    for (const [name, property] of Object.entries(type.properties)) {
      errors.push(...findTypeErrors(property, `${path}.properties.${name}`));
    }
  }
  return errors;
}

/** Checks data that is about to go through a port. */
export function checkPortData(type: ValueType, data: unknown): CheckResult<unknown> {
  const result = toValidator(type).safeParse(data);
  return result.success ? { ok: true, value: result.data } : { ok: false, errors: toSchemaErrors(result.error) };
}

/** Checks the props written by an agent and fills in the defaults it left out. */
export function resolveProps(manifest: BlockManifest, props: unknown): CheckResult<Record<string, unknown>> {
  // An empty properties map means "any object" for ports, but here it means the block takes no props.
  const hasProps = Object.keys(manifest.props.properties).length > 0;
  const validator = hasProps ? toValidator(manifest.props) : z.strictObject({});
  const result = validator.safeParse(props ?? {});
  if (!result.success) return { ok: false, errors: toSchemaErrors(result.error) };
  return { ok: true, value: result.data as Record<string, unknown> };
}
