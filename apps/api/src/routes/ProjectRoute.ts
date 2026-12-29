import { Hono } from "hono";
import type { AppEnv } from "../AppEnv";

export const projectRoute = new Hono<AppEnv>();

projectRoute.put("/:projectId/blueprint", (context) => context.get("container").projectController.saveBlueprint(context));
