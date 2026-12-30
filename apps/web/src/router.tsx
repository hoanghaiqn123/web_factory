import { createRootRoute, createRoute, createRouter, Navigate } from "@tanstack/react-router";
import { AppFrame } from "./components/AppFrame";
import { ProjectsPage } from "./pages/ProjectsPage";
import { SettingsPage } from "./pages/SettingsPage";
import { StartPage } from "./pages/StartPage";
import { WorkspacePage } from "./pages/WorkspacePage";

const rootRoute = createRootRoute({
  component: AppFrame,
  notFoundComponent: () => <Navigate to="/" />,
});

const routeTree = rootRoute.addChildren([
  createRoute({ getParentRoute: () => rootRoute, path: "/", component: StartPage }),
  createRoute({ getParentRoute: () => rootRoute, path: "/projects", component: ProjectsPage }),
  createRoute({ getParentRoute: () => rootRoute, path: "/projects/$projectId", component: WorkspacePage }),
  createRoute({ getParentRoute: () => rootRoute, path: "/settings", component: SettingsPage }),
]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
