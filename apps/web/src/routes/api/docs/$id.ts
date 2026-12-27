import { createFileRoute } from "@tanstack/react-router";
import { eq, and, asc } from "drizzle-orm";
import { DATA_DIR, db } from "#/server/db";
import { getUser } from "#/server/auth";
import { guides, steps } from "#/server/schema";
import { unlink } from "fs/promises";

async function ownDoc(id: string, ownerId: string) {
  const [doc] = await db
    .select()
    .from(guides)
    .where(and(eq(guides.id, id), eq(guides.ownerId, ownerId)))
    .limit(1);
  return doc;
}

export const Route = createFileRoute("/api/docs/$id")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const me = await getUser(request);
        if (!me) return new Response("Unauthorized", { status: 401 });
        const doc = await ownDoc(params.id, me.id);
        if (!doc) return new Response("Not found", { status: 404 });

        const rows = await db
          .select()
          .from(steps)
          .where(eq(steps.guideId, doc.id))
          .orderBy(asc(steps.position));
        return Response.json({
          ...doc,
          steps: rows.map(({ imagePath, ...step }) => ({
            ...step,
            image: imagePath ? `/api/images/${imagePath}` : undefined,
          })),
        });
      },

      PATCH: async ({ request, params }) => {
        const me = await getUser(request);
        if (!me) return new Response("Unauthorized", { status: 401 });
        if (!(await ownDoc(params.id, me.id))) return new Response("Not found", { status: 404 });

        const { title, status } = await request.json();
        const changes: Partial<typeof guides.$inferInsert> = { updatedAt: new Date() };
        if (typeof title === "string" && title.trim()) changes.title = title.trim().slice(0, 120);
        if (status === "published") {
          changes.status = "published";
          changes.publishedAt = new Date();
        }
        if (status === "draft") {
          changes.status = "draft";
          changes.publishedAt = null;
        }
        await db.update(guides).set(changes).where(eq(guides.id, params.id));
        return Response.json({ ok: true });
      },
      DELETE: async ({ request, params }) => {
        const me = await getUser(request);
        if (!me) return new Response("Unauthorized", { status: 401 });
        const doc = await ownDoc(params.id, me.id);
        if (!doc) return new Response("Not found", { status: 404 });

        // 1. collect file names BEFORE rows go away
        const rows = await db
          .select({ path: steps.imagePath })
          .from(steps)
          .where(eq(steps.guideId, params.id));
        const files = rows.flatMap((r) => (r.path ? [r.path] : []));
        if (doc.thumbnailPath) files.push(doc.thumbnailPath);

        // 2. delete doc. Steps go too (ON DELETE CASCADE)
        await db.delete(guides).where(eq(guides.id, params.id));

        // 3. delete files. Fail quiet, sweep catch leftovers
        await Promise.all(files.map((f) => unlink(`${DATA_DIR}/images/${f}`).catch(() => {})));
        return Response.json({ ok: true });
      },
    },
  },
});
