import { createFileRoute } from "@tanstack/react-router";
import { createHash, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "#/server/db";
import { sessions, users } from "#/server/schema";

const MONTH = 4 * 7 * 24 * 60 * 60;

export const Route = createFileRoute("/api/user/login")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { username, password } = await request.json();
        if (typeof username !== "string" || typeof password !== "string") {
          return new Response("Bad request", { status: 400 });
        }

        const [user] = await db.select().from(users).where(eq(users.username, username)).limit(1);
        // same answer for "no such user" and "wrong password"
        if (!user || !(await Bun.password.verify(password, user.passwordHash))) {
          return Response.json({ error: "Invalid login" }, { status: 401 });
        }

        const token = randomBytes(32).toString("hex");
        const tokenHash = createHash("sha256").update(token).digest("hex");
        await db.insert(sessions).values({
          tokenHash,
          userId: user.id,
          expiresAt: new Date(Date.now() + MONTH * 1000),
        });

        return Response.json(
          { ok: true },
          {
            headers: {
              "Set-Cookie": `session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${MONTH}`,
            },
          },
        );
      },
    },
  },
});
