import { McpServer, createMcpHandler } from "@modelcontextprotocol/server";
import type { Context } from "hono";
import { projectIdSchema } from "../dtos/LibraryDto";
import { parseInput } from "../dtos/ParseInput";
import type { IMcpController } from "../interfaces/IMcpController";
import type { CreateToolbox, IToolbox } from "../interfaces/IToolbox";

/** Offers the tools of one project to MCP clients such as Claude Code. */
export class McpController implements IMcpController {
  constructor(private readonly createToolbox: CreateToolbox) {}

  async handle(context: Context): Promise<Response> {
    const toolbox = this.createToolbox(parseInput(context.req.param("projectId"), projectIdSchema));
    return createMcpHandler(() => this.createServer(toolbox)).fetch(context.req.raw);
  }

  private createServer(toolbox: IToolbox): McpServer {
    const server = new McpServer({ name: "web-factory", version: "1.0.0" });
    for (const { name, description, inputSchema } of toolbox.tools) {
      server.registerTool(name, { description, inputSchema }, async (input) => {
        const { text, isError = false } = await toolbox.call({ name, input });
        return { content: [{ type: "text", text }], isError };
      });
    }
    return server;
  }
}
