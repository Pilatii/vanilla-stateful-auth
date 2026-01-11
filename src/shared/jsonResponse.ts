import { ServerResponse } from "node:http"

export function jsonResponse(res: ServerResponse, status: number, body: any) {
	res.statusCode = status
	res.end(JSON.stringify(body))
}