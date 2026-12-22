import { createFileRoute } from "@tanstack/react-router";
import { createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "#/server/db";
import { sessions } from "#/server/schema";

export const Route = createFileRoute("/api/user/logout")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = request.headers
          .get("cookie")
          ?.split(";")
          .map((c) => c.trim().split("="))
          .find(([name]) => name === "session")?.[1];
        if (token) {
          const tokenHash = createHash("sha256").update(token).digest("hex");
          await db.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
        }
        return Response.json(
          { ok: true },
          {
            headers: { "Set-Cookie": "session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0" },
          },
        );
      },
    },
  },
});
