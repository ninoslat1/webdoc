import { createFileRoute } from "@tanstack/react-router";
import { desc, eq, or } from "drizzle-orm";
import { db } from "#/server/db";
import { getUser } from "#/server/auth";
import { guides, users } from "#/server/schema";

export const Route = createFileRoute("/api/docs/latest")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const me = await getUser(request);
        if (!me) return new Response("Unauthorized", { status: 401 });

        const asked = Number(new URL(request.url).searchParams.get("limit"));
        const limit = Math.min(Math.max(asked || 10, 1), 50); // 1..50, default 10

        const rows = await db
          .select({
            id: guides.id,
            title: guides.title,
            status: guides.status,
            updatedAt: guides.updatedAt,
            thumbnailPath: guides.thumbnailPath,
            author: users.username,
          })
          .from(guides)
          .innerJoin(users, eq(users.id, guides.ownerId))
          // my docs, plus docs other people published
          .where(or(eq(guides.ownerId, me.id), eq(guides.status, "published")))
          .orderBy(desc(guides.updatedAt))
          .limit(limit);

        return Response.json(
          rows.map(({ thumbnailPath, ...doc }) => ({
            ...doc,
            thumbnail: thumbnailPath ? `/api/images/${thumbnailPath}` : undefined,
          })),
        );
      },
    },
  },
});
