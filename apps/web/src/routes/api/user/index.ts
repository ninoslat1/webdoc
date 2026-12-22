import { createFileRoute } from "@tanstack/react-router";
import { db } from "#/server/db";
import { users } from "#/server/schema";
import { getUser } from "#/server/auth";

export const Route = createFileRoute("/api/user/")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const me = await getUser(request);
        if (me?.role !== "admin") return new Response("Forbidden", { status: 403 });
        const list = await db
          .select({
            id: users.id,
            username: users.username,
            role: users.role,
            createdAt: users.createdAt,
          })
          .from(users);
        return Response.json(list);
      },
    },
  },
});
