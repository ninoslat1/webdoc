import { and, eq, gt } from "drizzle-orm";
import { db } from "./db";
import { sessions, users } from "./schema";

export const hashToken = (token: string) =>
  new Bun.CryptoHasher("sha256").update(token).digest("hex");

export const newToken = () =>
  Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("hex");

export const getSessionToken = (request: Request) =>
  request.headers
    .get("cookie")
    ?.split(";")
    .map((c) => c.trim().split("="))
    .find(([name]) => name === "session")?.[1];

export async function getUser(request: Request) {
  const token = getSessionToken(request);
  if (!token) return null;

  const [row] = await db
    .select({ id: users.id, username: users.username, role: users.role })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.tokenHash, hashToken(token)), gt(sessions.expiresAt, new Date())))
    .limit(1);
  return row ?? null;
}

export function sessionCookie(request: Request, token: string, maxAge: number) {
  const https =
    request.headers.get("x-forwarded-proto") === "https" ||
    new URL(request.url).protocol === "https:";
  return `session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${https ? "; Secure" : ""}`;
}
