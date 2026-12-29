import { Hono } from "hono";
import type { AppEnv } from "../AppEnv";
import { createContainer } from "../container";
import { apiRoute } from "./ApiRoute";
import { mcpRoute } from "./McpRoute";
import { previewRoute } from "./PreviewRoute";

export const rootRoute = new Hono<AppEnv>();

rootRoute.use("*", async (context, next) => {
  context.set("container", createContainer(context.env));
  await next();
});
rootRoute.use("*", (context, next) => context.get("container").developmentOnly.handle(context, next));

rootRoute.route("/api", apiRoute);
rootRoute.route("/mcp", mcpRoute);
rootRoute.route("/preview", previewRoute);
