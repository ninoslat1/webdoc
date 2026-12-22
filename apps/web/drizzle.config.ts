import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  schema: "./src/server/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: `${process.env.DATA_DIR ?? "./data"}/scribe.db` },
});
