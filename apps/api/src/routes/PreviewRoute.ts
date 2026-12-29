import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { cors } from "hono/cors";
import type { AppEnv } from "../AppEnv";
import { AppError } from "../errors/AppError";

const MAX_FLOW_BODY_BYTES = 100 * 1024;

const limitFlowBody = bodyLimit({
  maxSize: MAX_FLOW_BODY_BYTES,
  onError: () => {
    throw new AppError("too_large", 413, "Dữ liệu gửi đi quá lớn.");
  },
});

export const previewRoute = new Hono<AppEnv>();

// The sandboxed page has an origin of its own, so its requests all come from another origin.
previewRoute.use("*", cors());

// "_" cannot start a project id or a page path, so these never hide a page.
previewRoute.get("/_/blocks/:file", (context) => context.get("container").previewController.getBlockCode(context));
previewRoute.get("/:projectId/_/styles.css", (context) => context.get("container").previewController.getStyles(context));
previewRoute.post("/:projectId/_/flows", limitFlowBody, (context) =>
  context.get("container").previewController.runFlow(context),
);
previewRoute.get("/:projectId/*", (context) => context.get("container").previewController.showPage(context));
