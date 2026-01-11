import { router } from "../server";
import { hashPassword, verifyPassword } from "../infra/crypto/password";
import { generateSessionId } from "../infra/crypto/session-id";
import { createUser, getUserByEmail } from "../user/user.repository";
import { createSession, findSessionById, invalidateActiveSession } from "../session/session.repository";
import { readJsonBody } from "../shared/readJsonBody";
import { jsonResponse } from "../shared/jsonResponse";
import { parseCookies } from "../shared/parseCookies";

export function registerAuthRoutes() {
	router.register("POST", "/login", async (req, res) => {
		try {
			const { email, password } = await readJsonBody(req)

			if (!email || !password) {
				return jsonResponse(res, 400, { error: "Email and Password required" })
			}

			const user = await getUserByEmail(email)

			if (!user) {
				return jsonResponse(res, 401, { error: "Invalid credencials" })
			}

			const passwordMatch = await verifyPassword(password, user.password_hash)
			if (!passwordMatch) {
				return jsonResponse(res, 401, { error: "Invalid credencials" })
			}

			// Garante sessão única por usuario
			await invalidateActiveSession(user.id)

			const sessionId = generateSessionId()
			const expires_at = new Date(Date.now() + 1000 * 60 * 60 * 24 * 1) // 1 dia

			await createSession({
				id: sessionId,
				user_id: user.id,
				expires_at: expires_at,
				ip_address: req.socket.remoteAddress || null,
				user_agent: req.headers["user-agent"] || null
			})

			const cookie = `sid=${sessionId}; Path=/; HttpOnly; SameSite=Lax`
			res.setHeader("Set-Cookie", cookie)

			return jsonResponse(res, 200, { ok: true })

		} catch (error) {
			console.error(error)
			return jsonResponse(res, 500, { error: "Internal Error" })
		}
	})

	router.register("POST", "/register", async (req, res) => {
		try {
			const { email, password } = await readJsonBody(req)

			if (!email || !password) {
				return jsonResponse(res, 400, { error: "Email and Passoword required" })
			}

			const user = await getUserByEmail(email)
			if (user) {
				return jsonResponse(res, 400, { error: "User already registered" })
			}

			const hashed_password = await hashPassword(password)

			await createUser(email, hashed_password)
			return jsonResponse(res, 200, { ok: true })

		} catch (error) {
			console.error(error)
			return jsonResponse(res, 500, { error: "Internal Error" })
		}
	})

	router.register("POST", "/logout", async (req, res) => {
		const cookies = parseCookies(req)
		const sid = cookies["sid"]

		if (!sid) {
			return jsonResponse(res, 400, { error: "Bad request" })
		}

		const session = await findSessionById(sid)
		if (!session) {
			return jsonResponse(res, 400, { error: "Bad request" })
		}

		await invalidateActiveSession(session.user_id)
		res.setHeader("Set-Cookie", "sid=; Path=/; HttpOnly; Expires=Thu, 01 Jan 1970 00:00:00 GMT")

		return jsonResponse(res, 204, {})
	})
}
