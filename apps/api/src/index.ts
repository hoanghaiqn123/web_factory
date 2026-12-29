import { Hono } from "hono";
import type { AppEnv } from "./AppEnv";
import { createContainer } from "./container";
import { apiRoute } from "./routes/ApiRoute";

const app = new Hono<AppEnv>();

app.onError((error, context) => createContainer(context.env).errorHandler.handle(error, context));
app.route("/api", apiRoute);

export default app;
