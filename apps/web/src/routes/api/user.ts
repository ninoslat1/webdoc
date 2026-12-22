// routes/api/steps.ts
import type { Step } from "#/types/step";
import { createFileRoute } from "@tanstack/react-router";
import { readFile, writeFile } from "fs/promises";
import { db } from "#/server/db";

const CACHE_FILE = "cache.json";
const steps: Step[] = await readFile(CACHE_FILE, "utf8")
  .then(JSON.parse)
  .catch(() => []);

export const Route = createFileRoute("/api/user")({
  server: {
    handlers: {
      GET: async () => {
        return Response.json(steps);
      },
      POST: async ({ request }) => {
        steps.push((await request.json()) as Step);
        await writeFile("cache.json", JSON.stringify(steps, null, 2));
        return Response.json({ ok: true }, { status: 201 });
      },
      PATCH: async ({ request }) => {
        const { index, image, text } = await request.json();
        const step = steps[index];
        if (!step) return new Response("Not found", { status: 404 });
        if (image !== undefined) step.image = image;
        if (text !== undefined) step.text = text;
        await writeFile("cache.json", JSON.stringify(steps, null, 2));
        return Response.json({ ok: true });
      },
      DELETE: async ({ request }) => {
        const { index } = await request.json();
        const step = steps[index];
        if (!step) return new Response("Not found", { status: 404 });
        steps.splice(index, 1);
        await writeFile("cache.json", JSON.stringify(steps, null, 2));
        return Response.json({ ok: true });
      },
    },
  },
});
