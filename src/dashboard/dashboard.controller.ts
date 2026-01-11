import { sessionMiddleware } from "../middlewares/session.middleware";
import { router } from "../server";
import { jsonResponse } from "../shared/jsonResponse";

// Rota para testar o middleware
export function registerDashboardRoutes() {
	router.register("GET", "/dashboard", async (req, res) => {
		return jsonResponse(res, 200, { ok: true })

	}, sessionMiddleware)
}