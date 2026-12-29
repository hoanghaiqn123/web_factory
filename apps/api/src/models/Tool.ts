export type ToolResult = {
  text: string;
  isError?: boolean;
  /** Set when the site is saved, so the agent can stop without another model call. */
  saved?: { note?: string | undefined };
};
