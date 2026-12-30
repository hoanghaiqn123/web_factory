import { Hono } from "hono";
import type { AppEnv } from "../AppEnv";

export const styleRoute = new Hono<AppEnv>();

styleRoute.get("/", (context) => context.get("container").styleController.list(context));
