import type { Blueprint } from "@web-factory/schema";

export type Connection = Blueprint["connections"][number];

/** Data that has reached an in port, such as "form.status". */
export type Delivery = { to: string; data: unknown };

/** The backend part of a blueprint, with defaults filled in. */
export type BackendPlan = {
  blocks: { id: string; use: string; props: Record<string, unknown> }[];
  connections: Connection[];
};
