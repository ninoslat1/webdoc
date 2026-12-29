import { createMiddleware } from "@tanstack/react-start";
import { getUser } from "./auth";

export const authMiddleware = createMiddleware().server(async ({ next, request }) => {
  const user = await getUser(request);
  if (!user) return new Response("Unauthorized", { status: 401 });
  return next({ context: { user } }); // handler get context.user
});

export const adminMiddleware = createMiddleware()
  .middleware([authMiddleware])
  .server(async ({ next, context }) => {
    if (context.user.role !== "admin") return new Response("Forbidden", { status: 403 });
    return next();
  });
