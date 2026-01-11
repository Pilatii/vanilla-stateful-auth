import { IncomingMessage, ServerResponse } from "http";
import { parseCookies } from "../shared/parseCookies"
import { jsonResponse } from "../shared/jsonResponse";
import { findSessionById, touchSession } from "../session/session.repository"
import { getUserById } from "../user/user.repository"

export type Middleware = (req: IncomingMessage, res: ServerResponse) => Promise<void>

export async function sessionMiddleware(req: IncomingMessage, res: ServerResponse): Promise<void> {
	const cookies = parseCookies(req)

	const sid = cookies["sid"]
	if (!sid) {
		jsonResponse(res, 401, { error: "Unauthorized" })
		return
	}

	const session = await findSessionById(sid)
	if (!session) {
		jsonResponse(res, 401, { error: "Unauthorized" })
		return
	}

	const expiresAt = new Date(session.expires_at).getTime()
	if (!session.is_active || session.revoked_at || expiresAt <= Date.now()) {
		jsonResponse(res, 401, { error: "Unauthorized" })
		return
	}

	const user = await getUserById(session.user_id)
	if (!user) {
		jsonResponse(res, 401, { error: "Unauthorized" })
		return
	}

	await touchSession(session.id);
}