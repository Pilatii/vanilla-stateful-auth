import http, { IncomingMessage, Server, ServerResponse } from "http";
import { parse } from "url";
import "./auth/auth.controller"
import { registerAllRoutes } from "./routes";
import { jsonResponse } from "./shared/jsonResponse";
import type { Middleware } from "./middlewares/session.middleware"

export type Handler = (req: IncomingMessage, res: ServerResponse) => Promise<void>
export type RouteMethod = "GET" | "HEAD" | "PUT" | "DELETE" | "CONNECT" | "OPTIONS" | "TRACE" | "PATCH" | "POST"
export type RouteKey = `${RouteMethod} ${string}`

class Router {
	private routes = new Map<RouteKey, Handler>()
	private middlewares = new Map<RouteKey, Middleware[]>()

	register(method: RouteMethod, path: string, handler: Handler, ...middleware: Middleware[]) {
		const key = `${method.toUpperCase()} ${path}` as RouteKey

		if (middleware.length > 0) {
			this.middlewares.set(key, middleware)
		}

		this.routes.set(key, handler)
	}

	async handle(req: IncomingMessage, res: ServerResponse) {
		const method = req.method?.toLocaleUpperCase() || "GET"
		const url = parse(req.url || "", true)
		const path = url.pathname || "/"

		const key = `${method} ${path}` as RouteKey

		//Executa middlewares
		const middlewares = this.middlewares.get(key) || []

		for (const mw of middlewares) {
			await mw(req, res)

			if (res.headersSent || res.writableEnded) {
				return;
			}
		}

		//Executa handler
		const handler = this.routes.get(key)

		if (!handler) {
			return jsonResponse(res, 404, { error: "Not Found" })
		}

		try {
			await handler(req, res)

		} catch (error) {
			console.error("Unhandled erro: ", error)
			return jsonResponse(res, 500, { error: "Internal Server Error" })
		}
	}
}

export const router = new Router()

const server = http.createServer(async (req, res) => {
	res.setHeader("Content-Type", "application/json");
	await router.handle(req, res)
})

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000

server.listen(PORT, () => {
	console.log(`Server rodando em http://localhost:${PORT}`)
})

router.register("GET", "/health", async (req, res) => {
	return jsonResponse(res, 200, { ok: true })
})

registerAllRoutes()