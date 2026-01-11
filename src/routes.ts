import { registerAuthRoutes } from "./auth/auth.controller";
import { registerDashboardRoutes } from "./dashboard/dashboard.controller";

export function registerAllRoutes() {
	registerAuthRoutes()
	registerDashboardRoutes()
}