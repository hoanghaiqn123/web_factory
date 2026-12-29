import type { BlockManifest } from "../src";

const EMAIL = { type: "object", properties: { email: { type: "string" } }, required: ["email"] } as const;

export const HERO: BlockManifest = {
  id: "fe.hero@1",
  description: "Large banner with a title. Use at the top of a page.",
  props: {
    type: "object",
    properties: {
      title: { type: "string" },
      align: { type: "string", enum: ["start", "center"], default: "center" },
      subtitle: { type: "string" },
    },
    required: ["title"],
  },
  ports: { in: {}, out: {} },
  permissions: [],
};

export const EMAIL_FORM: BlockManifest = {
  id: "fe.email-form@1",
  description: "Form with one email field.",
  props: { type: "object", properties: { button: { type: "string", default: "Send" } } },
  ports: {
    in: { status: { type: "object", properties: { ok: { type: "boolean" } }, required: ["ok"] } },
    out: { submit: { ...EMAIL, required: ["email"] } },
  },
  permissions: [],
};

export const DB_INSERT: BlockManifest = {
  id: "be.db-insert@1",
  description: "Saves one row to a table.",
  props: { type: "object", properties: { table: { type: "string" } }, required: ["table"] },
  ports: {
    in: { input: { type: "object", properties: {} } },
    out: { result: { type: "object", properties: { ok: { type: "boolean" }, id: { type: "integer" } }, required: ["ok"] } },
  },
  permissions: ["db"],
};

export const MANIFESTS = new Map([HERO, EMAIL_FORM, DB_INSERT].map((manifest) => [manifest.id, manifest]));
