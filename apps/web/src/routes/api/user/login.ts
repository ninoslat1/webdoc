import { createFileRoute } from "@tanstack/react-router";
import { db } from "#/server/db";
import { sessions, users } from "#/server/schema";
import { eq } from "drizzle-orm";
import { getUser, hashToken, newToken, sessionCookie } from "#/server/auth";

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
        if (!user || !(await Bun.password.verify(password, user.passwordHash))) {
          return Response.json({ error: "Invalid login" }, { status: 401 });
        }

        const token = newToken();
        await db.insert(sessions).values({
          tokenHash: hashToken(token),
          userId: user.id,
          expiresAt: new Date(Date.now() + MONTH * 1000),
        });

        return Response.json(
          { ok: true },
          { headers: { "Set-Cookie": sessionCookie(request, token, MONTH) } },
        );
      },
    },
  },
});
