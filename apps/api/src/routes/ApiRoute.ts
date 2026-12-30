import { Hono } from "hono";
import type { AppEnv } from "../AppEnv";
import { aiRoute } from "./AiRoute";
import { blockRoute } from "./BlockRoute";
import { projectRoute } from "./ProjectRoute";
import { styleRoute } from "./StyleRoute";

export const apiRoute = new Hono<AppEnv>();

apiRoute.use("*", (context, next) => context.get("container").localOrigin.handle(context, next));

apiRoute.route("/ai", aiRoute);
apiRoute.route("/blocks", blockRoute);
apiRoute.route("/projects", projectRoute);
apiRoute.route("/styles", styleRoute);
