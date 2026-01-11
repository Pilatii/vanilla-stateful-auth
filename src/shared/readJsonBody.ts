import { IncomingMessage } from "node:http"

export async function readJsonBody<T = any>(req: IncomingMessage): Promise<T> {
	return new Promise((resolve, reject) => {
		let data = ""
		req.on("data", chunk => (data += chunk))
		req.on("end", () => {
			try {
				const parsed = data ? JSON.parse(data) : {}
				resolve(parsed)

			} catch (e) {
				reject(e)
			}
		})
	})
}