import { sqliteTable, text, integer, real, index } from "drizzle-orm/sqlite-core";

const now = () => new Date();
const uuid = () => crypto.randomUUID();

export const users = sqliteTable("users", {
  id: text("id").primaryKey().$defaultFn(uuid),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ["admin", "user"] })
    .notNull()
    .default("user"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(now),
});

export const sessions = sqliteTable("sessions", {
  tokenHash: text("token_hash").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
});

export const guides = sqliteTable("guides", {
  id: text("id").primaryKey().$defaultFn(uuid),
  ownerId: text("owner_id")
    .notNull()
    .references(() => users.id),
  title: text("title").notNull(),
  status: text("status", { enum: ["draft", "published"] })
    .notNull()
    .default("draft"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(now),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().$defaultFn(now),
  publishedAt: integer("published_at", { mode: "timestamp_ms" }),
  thumbnailPath: text("thumbnail_path"),
});

export const steps = sqliteTable(
  "steps",
  {
    id: text("id").primaryKey().$defaultFn(uuid),
    guideId: text("guide_id")
      .notNull()
      .references(() => guides.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    text: text("text").notNull(),
    url: text("url").notNull(),
    x: real("x"),
    y: real("y"),
    imagePath: text("image_path"),
  },
  (t) => [index("steps_guide").on(t.guideId, t.position)],
);
