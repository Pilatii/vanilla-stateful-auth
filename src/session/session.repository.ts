import { query } from "../infra/db/pool"


export type SessionRow = {
	id: string
	user_id: string
	created_at: string
	expires_at: string
	revoked_at: string | null
	last_used_at: string | null
	is_active: boolean
	ip_address: string | null
	user_agent: string | null
}

export async function findSessionById(id: string): Promise<SessionRow | null> {
	const res = await query<SessionRow>(
		`SELECT id, user_id, created_at, expires_at, revoked_at, last_used_at, is_active, ip_address, user_agent
		FROM sessions
		WHERE id = $1
		LIMIT 1`,
		[id]
	);

	return res.rows[0] || null;
}

export async function invalidateActiveSession(userId: string): Promise<void> {
	await query(
		`UPDATE sessions
		SET is_active = false,
		revoked_at = now()
		WHERE user_id = $1
		AND is_active = true`,
		[userId]
	);
}

export async function createSession(params: {
	id: string;
	user_id: string;
	expires_at: Date;
	ip_address?: string | null;
	user_agent?: string | null;
}): Promise<void> {
	const { id, user_id, expires_at, ip_address = null, user_agent = null } = params;

	await query(
		`INSERT INTO sessions (
		id,
		user_id,
		expires_at,
		is_active,
		ip_address,
		user_agent
		) VALUES ($1, $2, $3, true, $4, $5)`,
		[id, user_id, expires_at, ip_address, user_agent]
	);
}

export async function touchSession(id: string): Promise<void> {
	await query(
		`UPDATE sessions
		SET last_used_at = now()
		WHERE id = $1`,
		[id]
	);
}

export async function revokeSession(id: string): Promise<void> {
	await query(
		`UPDATE sessions
		SET is_active = false,
		revoked_at = now()
		WHERE id = $1`,
		[id]
	);
}