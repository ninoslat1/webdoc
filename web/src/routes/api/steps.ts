// routes/api/steps.ts
import type { Step } from "#/types/step";
import { createFileRoute } from "@tanstack/react-router";
import { readFile, writeFile } from "fs/promises";

const CACHE_FILE = "cache.json";
const steps: Step[] = await readFile(CACHE_FILE, "utf8")
  .then(JSON.parse)
  .catch(() => []);

export const Route = createFileRoute("/api/steps")({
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
    },
  },
});
