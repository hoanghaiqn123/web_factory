import { Hono } from "hono";
import type { AppEnv } from "../AppEnv";

export const blockRoute = new Hono<AppEnv>();

blockRoute.post("/", (context) => context.get("container").blockController.publish(context));
