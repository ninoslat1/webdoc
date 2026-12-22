import { createFileRoute } from "@tanstack/react-router";
import { db } from "#/server/db";
import { users } from "#/server/schema";
import { getUser } from "#/server/auth";

export const Route = createFileRoute("/api/user/register")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const me = await getUser(request);
        if (!me) return new Response("Unauthorized", { status: 401 });
        if (me.role !== "admin") return new Response("Forbidden", { status: 403 });

        const { username, password, role } = await request.json();
        if (typeof username !== "string" || !/^[a-z0-9_.-]{3,32}$/i.test(username)) {
          return Response.json(
            { error: "Username must be 3-32 letters, numbers, _ . -" },
            { status: 400 },
          );
        }
        if (typeof password !== "string" || password.length < 8) {
          return Response.json(
            { error: "Password must be at least 8 characters" },
            { status: 400 },
          );
        }

        try {
          const [created] = await db
            .insert(users)
            .values({
              username,
              passwordHash: await Bun.password.hash(password),
              role: role === "admin" ? "admin" : "user",
            })
            .returning({ id: users.id, username: users.username, role: users.role });
          return Response.json(created, { status: 201 });
        } catch {
          return Response.json({ error: "Username already exists" }, { status: 409 });
        }
      },
    },
  },
});
