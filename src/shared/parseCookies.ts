import { IncomingMessage } from "node:http"

export function parseCookies(req: IncomingMessage): Record<string, string> {
	const header = req.headers["cookie"]
	if (!header) return {}

	const out: Record<string, string> = {}
	
	header.split(";").forEach(pair => {
		const [key, value] = pair.trim().split("=", 2)
		out[key] = decodeURIComponent(value)
	})

	return out
}