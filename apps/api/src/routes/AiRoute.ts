import { Hono } from "hono";
import type { AppEnv } from "../AppEnv";

export const aiRoute = new Hono<AppEnv>();

aiRoute.use("*", (context, next) => context.get("container").developmentOnly.handle(context, next));

aiRoute.get("/models", (context) => context.get("container").aiController.listModels(context));
aiRoute.post("/generate", (context) => context.get("container").aiController.generate(context));
