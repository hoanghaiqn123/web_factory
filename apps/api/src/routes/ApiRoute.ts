import { Hono } from "hono";
import type { AppEnv } from "../AppEnv";
import { aiRoute } from "./AiRoute";
import { blockRoute } from "./BlockRoute";
import { projectRoute } from "./ProjectRoute";

export const apiRoute = new Hono<AppEnv>();

apiRoute.route("/ai", aiRoute);
apiRoute.route("/blocks", blockRoute);
apiRoute.route("/projects", projectRoute);
