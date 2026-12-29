import type { BlockManifest } from "./Block";
import type { ObjectType, StringFormat, ValueType } from "./ValueType";

const FORMAT_NAMES: Record<StringFormat, string> = {
  identifier: "snake_case string",
  link: "link",
  image: "image https URL",
};

/**
 * Describes a block to a model in as few tokens as possible.
 * The notation follows TypeScript, which is several times shorter than the JSON Schema in the manifest.
 */
export function describeBlock({ id, description, props, ports }: BlockManifest): string {
  const lines = [
    `${id}: ${description}`,
    Object.keys(props.properties).length > 0 && `  props ${describeObject(props)}`,
    ...Object.entries(ports.in).map(([name, type]) => `  in ${name} ${describeType(type)}`),
    ...Object.entries(ports.out).map(([name, type]) => `  out ${name} ${describeType(type)}`),
  ];
  return lines.filter(Boolean).join("\n");
}

function describeObject({ properties, required = [] }: ObjectType): string {
  const fields = Object.entries(properties).map(([name, type]) => {
    const isOptional = !required.includes(name) || type.default !== undefined;
    const fallback = type.default === undefined ? "" : ` = ${JSON.stringify(type.default)}`;
    const comment = type.description ? ` /* ${type.description} */` : "";
    return `${name}${isOptional ? "?" : ""}: ${describeType(type)}${fallback}${comment}`;
  });
  return fields.length > 0 ? `{ ${fields.join(", ")} }` : "{ any }";
}

function describeType(type: ValueType): string {
  switch (type.type) {
    case "string":
      if (type.enum) return type.enum.map((value) => JSON.stringify(value)).join(" | ");
      return type.format ? FORMAT_NAMES[type.format] : "string";
    case "number":
    case "integer":
      return `${type.type}${describeRange(type.minimum, type.maximum)}`;
    case "boolean":
      return "boolean";
    case "array":
      return `(${describeType(type.items)})[]${type.minItems ? ` with ${type.minItems}+ items` : ""}`;
    case "object":
      return describeObject(type);
  }
}

function describeRange(minimum?: number, maximum?: number): string {
  if (minimum === undefined && maximum === undefined) return "";
  return ` ${minimum ?? ""}..${maximum ?? ""}`;
}
