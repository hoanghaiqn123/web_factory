import { Hono } from "hono";
import type { AppEnv } from "../AppEnv";

export const projectRoute = new Hono<AppEnv>();

projectRoute.get("/:projectId", (context) => context.get("container").projectController.show(context));
projectRoute.put("/:projectId/style", (context) => context.get("container").projectController.setStyle(context));
projectRoute.post("/:projectId/wireframe", (context) => context.get("container").wireframeController.draw(context));
projectRoute.put("/:projectId/wireframe", (context) => context.get("container").wireframeController.save(context));
projectRoute.put("/:projectId/blueprint", (context) => context.get("container").projectController.saveBlueprint(context));
projectRoute.post("/:projectId/build", (context) => context.get("container").projectController.build(context));
