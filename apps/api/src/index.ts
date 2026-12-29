import { Hono } from "hono";
import type { AppEnv } from "./AppEnv";
import { createContainer } from "./container";
import { rootRoute } from "./routes/RootRoute";

export { DatabaseBinding } from "./bindings/DatabaseBinding";
export { ProjectDatabase } from "./durable/ProjectDatabase";

const app = new Hono<AppEnv>();

app.onError((error, context) => createContainer(context.env).errorHandler.handle(error, context));
app.route("/", rootRoute);

export default app;
