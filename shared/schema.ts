import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const SKILL_CATEGORIES = [
  "Coding",
  "Product",
  "Design",
  "Data",
  "Finance",
  "Interview",
  "Writing",
  "Other",
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  role: text("role").notNull().$type<"student" | "recruiter">(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  username: text("username").notNull().unique(),
  school: text("school"),
  gradYear: integer("grad_year"),
  headline: text("headline"),
  topSkills: text("top_skills"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const posts = pgTable("posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  videoUrl: text("video_url").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull().$type<SkillCategory>(),
  proofBadge: boolean("proof_badge").default(false).notNull(),
  evidenceUrl: text("evidence_url"),
  tags: text("tags"),
  reportsCount: integer("reports_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const savedPosts = pgTable("saved_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  recruiterId: varchar("recruiter_id").notNull().references(() => users.id),
  postId: varchar("post_id").notNull().references(() => posts.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("saved_posts_unique").on(table.recruiterId, table.postId),
]);

export const events = pgTable("events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull().$type<"post_created" | "post_viewed" | "post_saved" | "profile_viewed">(),
  userId: varchar("user_id"),
  postId: varchar("post_id"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertPostSchema = createInsertSchema(posts).omit({
  id: true,
  createdAt: true,
  reportsCount: true,
});

export const insertSavedPostSchema = createInsertSchema(savedPosts).omit({
  id: true,
  createdAt: true,
});

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  createdAt: true,
});

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/),
  role: z.enum(["student", "recruiter"]),
  school: z.string().optional(),
  gradYear: z.number().optional(),
  headline: z.string().optional(),
  topSkills: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const createPostSchema = z.object({
  videoUrl: z.string().url(),
  title: z.string().min(1).max(60),
  description: z.string().min(1).max(200),
  category: z.enum(SKILL_CATEGORIES),
  proofBadge: z.boolean().default(false),
  evidenceUrl: z.string().url().optional().or(z.literal("")),
  tags: z.string().optional(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertPost = z.infer<typeof insertPostSchema>;
export type Post = typeof posts.$inferSelect;
export type SavedPost = typeof savedPosts.$inferSelect;
export type InsertSavedPost = z.infer<typeof insertSavedPostSchema>;
export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;

export type PostWithUser = Post & { user: Pick<User, "id" | "name" | "username" | "school" | "headline"> };
