import type { Container } from "./container";
import type { Env } from "./Env";

/** Shared by every Hono instance, so that routes can read the container. */
export type AppEnv = { Bindings: Env; Variables: { container: Container } };
