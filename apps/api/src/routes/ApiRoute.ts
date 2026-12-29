import { Hono } from "hono";
import type { AppEnv } from "../AppEnv";
import { createContainer } from "../container";
import { aiRoute } from "./AiRoute";

export const apiRoute = new Hono<AppEnv>();

apiRoute.use("*", async (context, next) => {
  context.set("container", createContainer(context.env));
  await next();
});

apiRoute.route("/ai", aiRoute);
