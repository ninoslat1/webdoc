import { createFileRoute } from "@tanstack/react-router";
import { desc, eq, inArray, or, and } from "drizzle-orm";
import { db } from "#/server/db";
import { guides, guideTopics, topics, users } from "#/server/schema";
import { authMiddleware } from "#/server/middleware";

export const Route = createFileRoute("/api/docs/latest")({
  server: {
    middleware: [authMiddleware],
    handlers: {
      GET: async ({ request, context }) => {
        const params = new URL(request.url).searchParams;
        const asked = Number(params.get("limit"));
        const limit = Math.min(Math.max(asked || 10, 1), 50);
        const topicIds = [...new Set(params.getAll("topic"))]; // ?topic=a&topic=b

        // 1. docs. No topic join, so no duplicate rows
        const rows = await db
          .select({
            id: guides.id,
            ownerId: guides.ownerId,
            title: guides.title,
            status: guides.status,
            updatedAt: guides.updatedAt,
            thumbnailPath: guides.thumbnailPath,
            author: users.username,
          })
          .from(guides)
          .innerJoin(users, eq(users.id, guides.ownerId))
          .where(
            and(
              or(eq(guides.ownerId, context.user.id), eq(guides.status, "published")),
              topicIds.length
                ? inArray(
                    guides.id,
                    db
                      .select({ id: guideTopics.guideId })
                      .from(guideTopics)
                      .where(inArray(guideTopics.topicId, topicIds)),
                  )
                : undefined,
            ),
          )
          .orderBy(desc(guides.updatedAt))
          .limit(limit);

        // 2. labels for those docs only, one query
        const byDoc = new Map<string, { id: string; name: string }[]>();
        if (rows.length) {
          const links = await db
            .select({ guideId: guideTopics.guideId, id: topics.id, name: topics.name })
            .from(guideTopics)
            .innerJoin(topics, eq(topics.id, guideTopics.topicId))
            .where(
              inArray(
                guideTopics.guideId,
                rows.map((r) => r.id),
              ),
            );
          for (const { guideId, ...topic } of links) {
            byDoc.set(guideId, [...(byDoc.get(guideId) ?? []), topic]);
          }
        }

        return Response.json(
          rows.map(({ thumbnailPath, ...doc }) => ({
            ...doc,
            thumbnail: thumbnailPath ? `/api/images/${thumbnailPath}` : undefined,
            topics: (byDoc.get(doc.id) ?? []).sort((a, b) => a.name.localeCompare(b.name)),
          })),
        );
      },
    },
  },
});
