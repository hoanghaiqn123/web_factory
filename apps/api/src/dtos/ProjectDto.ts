import { styleIdSchema } from "@web-factory/schema";
import { z } from "zod";

export const setStyleSchema = z.object({ style: styleIdSchema });

export type SetStyleRequestDto = z.input<typeof setStyleSchema>;
export type ProjectResponseDto = {
  /** Missing when the site has the neutral look. */
  style?: string | undefined;
  /** Columns of saved data that every visitor can see. */
  publicColumns: string[];
  previewPath: string;
};
