import type { Wireframe } from "@web-factory/schema";

export type ProjectWireframe = {
  /** The request of the user that the wireframe was drawn for. */
  prompt: string;
  wireframe: Wireframe;
};
