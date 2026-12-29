import { createFileRoute } from "@tanstack/react-router";
import { readFile } from "fs/promises";
import { DATA_DIR } from "#/server/db";
import { authMiddleware } from "#/server/middleware";

export const Route = createFileRoute("/api/images/$file")({
  server: {
    middleware: [authMiddleware],
    handlers: {
      GET: async ({ params }) => {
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
