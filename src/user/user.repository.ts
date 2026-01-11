import { query } from "../infra/db/pool"

export type UserRow = {
	id: string,
	email: string,
	password_hash: string,
	is_active: boolean,
	create_at: string,
	update_at: string,
	role: string
}

export async function getUserByEmail(email: string): Promise<UserRow | null> {
	const res = await query<UserRow>(
		`SELECT id, email, password_hash, is_active, created_at, updated_at
		FROM users
		WHERE email = $1
		LIMIT 1`,
		[email]
	)

	return res.rows[0] || null
}

export async function getUserById(id: string): Promise<UserRow | null> {
	const res = await query<UserRow>(
		`SELECT id, email, password_hash, is_active, created_at, updated_at
		FROM users
		WHERE id = $1
		LIMIT 1`,
		[id]
	)

	return res.rows[0] || null
}

export async function createUser(email: string, password_hash: string): Promise<void> {
	const res = await query(
		`INSERT INTO users (email, password_hash, is_active)
		VALUES ($1, $2, $3)`,
		[ email, password_hash, true ]
	)
}