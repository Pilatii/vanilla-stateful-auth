import { Pool, QueryResult, QueryResultRow } from "pg";

export const pool = new Pool({
	host: "localhost",
	port: 5432,
	user: "auth",
	password: "auth",
	database: "stateful_auth",
	idleTimeoutMillis: 30000,
	connectionTimeoutMillis: 5000
})

pool.on("connect", () => {
	console.log("[db] New connection open")
})

pool.on("error", (error) => {
	console.error("[db] Unexpected pool error: ", error)
	process.exit(1)
})

export async function query<T extends QueryResultRow>(text: string, params?: any[]): Promise<QueryResult<T>> {
	const start = Date.now()
	const res = await pool.query<T>(text, params)
	const duration = Date.now() - start

	if (process.env.DB_LOG === "true") {
		console.log("[db]", { text, params, rows: res.rowCount, duration_ms: duration })
	}

	return res
}

export async function testConnection() {
	const res = await query("SELECT 1 as ok")
	return res.rows[0]?.ok === 1
}

export async function closePool() {
	await pool.end()
}