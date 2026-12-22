import { createFileRoute } from "@tanstack/react-router";
import { readFile } from "fs/promises";
import { DATA_DIR } from "#/server/db";
import { getUser } from "#/server/auth";

export const Route = createFileRoute("/api/images/$file")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        if (!(await getUser(request))) return new Response("Unauthorized", { status: 401 });
        // only our own file names, which also blocks ../ tricks
        if (!/^[0-9a-f-]{36}\.webp$/.test(params.file))
          return new Response("Not found", { status: 404 });
        try {
          const file = await readFile(`${DATA_DIR}/images/${params.file}`);
          return new Response(file, {
            headers: { "Content-Type": "image/webp", "Cache-Control": "private, max-age=3600" },
          });
        } catch {
          return new Response("Not found", { status: 404 });
        }
      },
    },
  },
});
