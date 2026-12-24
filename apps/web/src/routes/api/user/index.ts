import { createFileRoute } from "@tanstack/react-router";
import { getUser } from "#/server/auth";

export const Route = createFileRoute("/api/user/")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const me = await getUser(request);
        if (!me) return Response.json({ error: "Not logged in" }, { status: 401 });
        return Response.json(me);
      },
    },
  },
});
