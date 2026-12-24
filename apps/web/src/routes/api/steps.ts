import { createFileRoute } from "@tanstack/react-router";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { copyFile, unlink, writeFile } from "fs/promises";
import { db, DATA_DIR } from "#/server/db";
import { getUser } from "#/server/auth";
import { guides, steps } from "#/server/schema";

const WEBP_PREFIX = "data:image/webp;base64,";

async function saveImage(stepId: string, dataUrl: string) {
  if (!dataUrl.startsWith(WEBP_PREFIX)) throw new Error("Image must be a WebP data URL");
  const file = `${stepId}.webp`;
  await writeFile(
    `${DATA_DIR}/images/${file}`,
    Buffer.from(dataUrl.slice(WEBP_PREFIX.length), "base64"),
  );
  return file;
}

async function currentDraft(ownerId: string) {
  const [draft] = await db
    .select()
    .from(guides)
    .where(and(eq(guides.ownerId, ownerId), eq(guides.status, "draft")))
    .orderBy(desc(guides.updatedAt))
    .limit(1);
  if (draft) return draft;
  const [created] = await db.insert(guides).values({ ownerId, title: "My guide" }).returning();
  return created!;
}

async function ownStep(id: string, ownerId: string) {
  const [row] = await db
    .select({ id: steps.id, guideId: steps.guideId, imagePath: steps.imagePath })
    .from(steps)
    .innerJoin(guides, eq(guides.id, steps.guideId))
    .where(and(eq(steps.id, id), eq(guides.ownerId, ownerId)))
    .limit(1);
  return row;
}

export const Route = createFileRoute("/api/steps")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const me = await getUser(request);
        if (!me) return new Response("Unauthorized", { status: 401 });
        const draft = await currentDraft(me.id);
        const rows = await db
          .select()
          .from(steps)
          .where(eq(steps.guideId, draft.id))
          .orderBy(asc(steps.position));
        return Response.json(
          rows.map(({ imagePath, ...step }) => ({
            ...step,
            image: imagePath ? `/api/images/${imagePath}` : undefined,
          })),
        );
      },

      POST: async ({ request }) => {
        const me = await getUser(request);
        if (!me) return new Response("Unauthorized", { status: 401 });
        const { text, url, x, y, image } = await request.json();
        if (typeof text !== "string" || typeof url !== "string") {
          return new Response("Bad request", { status: 400 });
        }

        const draft = await currentDraft(me.id);
        const [{ last }] = await db
          .select({ last: sql<number>`coalesce(max(${steps.position}), 0)` })
          .from(steps)
          .where(eq(steps.guideId, draft.id));

        const id = crypto.randomUUID();
        const imagePath = typeof image === "string" ? await saveImage(id, image) : null;
        if (imagePath && !draft.thumbnailPath) {
          const thumb = `${draft.id}.webp`; // uuid name, images route accept it
          await copyFile(`${DATA_DIR}/images/${imagePath}`, `${DATA_DIR}/images/${thumb}`);
          await db.update(guides).set({ thumbnailPath: thumb }).where(eq(guides.id, draft.id));
        }
        await db
          .insert(steps)
          .values({ id, guideId: draft.id, position: last! + 1, text, url, x, y, imagePath });
        await db.update(guides).set({ updatedAt: new Date() }).where(eq(guides.id, draft.id));
        return Response.json({ ok: true, id }, { status: 201 });
      },

      PATCH: async ({ request }) => {
        const me = await getUser(request);
        if (!me) return new Response("Unauthorized", { status: 401 });
        const { id, text, image } = await request.json();
        if (!(await ownStep(id, me.id))) return new Response("Not found", { status: 404 });

        const changes: Partial<typeof steps.$inferInsert> = {};
        if (typeof text === "string") changes.text = text;
        if (typeof image === "string") changes.imagePath = await saveImage(id, image);
        if (Object.keys(changes).length)
          await db.update(steps).set(changes).where(eq(steps.id, id));
        return Response.json({ ok: true });
      },

      DELETE: async ({ request }) => {
        const me = await getUser(request);
        if (!me) return new Response("Unauthorized", { status: 401 });
        const { id } = await request.json();
        const step = await ownStep(id, me.id);
        if (!step) return new Response("Not found", { status: 404 });

        await db.delete(steps).where(eq(steps.id, id));
        if (step.imagePath) await unlink(`${DATA_DIR}/images/${step.imagePath}`).catch(() => {});
        return Response.json({ ok: true });
      },
    },
  },
});
