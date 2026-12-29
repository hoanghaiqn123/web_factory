import { Hono } from "hono";
import type { AppEnv } from "../AppEnv";

export const aiRoute = new Hono<AppEnv>();

aiRoute.get("/models", (context) => context.get("container").aiController.listModels(context));
aiRoute.post("/generate", (context) => context.get("container").aiController.generate(context));
