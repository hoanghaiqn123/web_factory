import { styleIdSchema } from "@web-factory/schema";
import type { Wireframe } from "@web-factory/schema";
import { z } from "zod";
import type { Workspace } from "../models/Workspace";

export const setStyleSchema = z.object({ style: styleIdSchema });
export type SetStyleRequestDto = z.input<typeof setStyleSchema>;

export type ProjectResponseDto = {
  /** The request of the user. Missing for sites made without the app, as is the wireframe. */
  prompt?: string | undefined;
  wireframe?: Wireframe | undefined;
  /** Missing when the site has the neutral look. */
  style?: string | undefined;
  /** Missing until the wireframe is approved and assembled. */
  site?: SiteDto | undefined;
};

type SiteDto = {
  /** Columns of saved data that every visitor can see. */
  publicColumns: string[];
  previewPath: string;
};

export function toProjectResponse(id: string, { draft, site }: Workspace): ProjectResponseDto {
  return {
    ...draft,
    style: site ? site.blueprint.style : draft?.wireframe.style,
    site: site && { publicColumns: site.publicColumns, previewPath: toPreviewPath(id) },
  };
}

export function toPreviewPath(projectId: string): string {
  return `/preview/${projectId}/`;
}
