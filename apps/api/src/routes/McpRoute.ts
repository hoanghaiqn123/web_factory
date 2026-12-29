import { Hono } from "hono";
import type { AppEnv } from "../AppEnv";

export const mcpRoute = new Hono<AppEnv>();

mcpRoute.use("*", (context, next) => context.get("container").localOrigin.handle(context, next));

mcpRoute.all("/:projectId", (context) => context.get("container").mcpController.handle(context));
