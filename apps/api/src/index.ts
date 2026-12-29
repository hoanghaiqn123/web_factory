import { Hono } from "hono";
import { createContainer } from "./container";
import type { Container } from "./container";
import type { Env } from "./env";

type AppEnv = { Bindings: Env; Variables: { container: Container } };

const app = new Hono<AppEnv>();

app.onError((error, context) => createContainer(context.env).errorHandler.handle(error, context));
app.use("/api/*", async (context, next) => {
  context.set("container", createContainer(context.env));
  await next();
});
app.use("/api/ai/*", (context, next) => context.get("container").developmentOnly.handle(context, next));

app.get("/api/ai/models", (context) => context.get("container").aiController.listModels(context));
app.post("/api/ai/generate", (context) => context.get("container").aiController.generate(context));

export default app;
