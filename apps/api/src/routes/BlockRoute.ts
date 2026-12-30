import { Hono } from "hono";
import type { AppEnv } from "../AppEnv";

export const blockRoute = new Hono<AppEnv>();

blockRoute.get("/", (context) => context.get("container").blockController.list(context));
blockRoute.post("/", (context) => context.get("container").blockController.publish(context));
