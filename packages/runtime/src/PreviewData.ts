import type { Style } from "@web-factory/schema";
import type { Connection } from "./Flow";

/** What the browser needs to show one page. Contains nothing about backend blocks. */
export type PreviewData = {
  /** Two letters, such as "vi". */
  language: string;
  /** The neutral look is used without one. */
  style?: Style | undefined;
  blocks: {
    id: string;
    /** Block id, such as "fe.hero@1". */
    use: string;
    props: Record<string, unknown>;
    outPorts: string[];
  }[];
  /** Connections between two FE blocks. */
  links: Connection[];
  /** FE out ports that lead to a backend block, such as "form.submit". */
  serverPorts: string[];
};

export type PreviewUrls = {
  flows: string;
  blocks: string;
  /** Folder with the Astryx texts of each language. */
  locales: string;
  /** Goes before a page path such as "/menu". */
  pages: string;
};
