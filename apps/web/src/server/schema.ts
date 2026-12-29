import { sqliteTable, text, integer, real, index, primaryKey } from "drizzle-orm/sqlite-core";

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

export const topics = sqliteTable("topics", {
  id: text("id").primaryKey().$defaultFn(uuid),
  name: text("name").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(now),
});

export const guideTopics = sqliteTable(
  "guide_topics",
  {
    guideId: text("guide_id")
      .notNull()
      .references(() => guides.id, { onDelete: "cascade" }),
    topicId: text("topic_id")
      .notNull()
      .references(() => topics.id, { onDelete: "cascade" }),
  },
  (t) => [
    primaryKey({ columns: [t.guideId, t.topicId] }), // same pair cannot twice
    index("guide_topics_topic").on(t.topicId), // fast "docs in topic"
  ],
);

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
