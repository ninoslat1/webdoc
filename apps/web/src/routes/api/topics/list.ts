import { createFileRoute } from "@tanstack/react-router";
import { eq, inArray, sql, asc } from "drizzle-orm";
import { authMiddleware } from "#/server/middleware";
import { db } from "#/server/db";
import { guideTopics, topics } from "#/server/schema";

export const Route = createFileRoute("/api/topics/list")({
  server: {
    middleware: [authMiddleware],
    handlers: {
      GET: async () => {
        const rows = await db
          .select({
            id: topics.id,
            name: topics.name,
            count: sql<number>`count(${guideTopics.guideId})`,
          })
          .from(topics)
          .leftJoin(guideTopics, eq(guideTopics.topicId, topics.id))
          .groupBy(topics.id)
          .orderBy(asc(topics.name));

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

        if (byDoc.size > 0) {
          return Response.json({
            data: byDoc,
            message: "List topic fetched",
          });
        } else {
          return Response.json({
            message: "List topic is zero",
          });
        }
      },
    },
  },
});
