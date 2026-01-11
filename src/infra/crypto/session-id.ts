import { randomBytes } from "crypto";

export function generateSessionId(bytes: number = 32): string {
	return randomBytes(bytes).toString("hex")
}