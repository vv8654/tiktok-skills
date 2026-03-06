import { eq, desc, and, sql, ne } from "drizzle-orm";
import { db } from "./db";
import { users, posts, savedPosts, events } from "@shared/schema";
import type { User, InsertUser, Post, InsertPost, PostWithUser, SavedPost, InsertSavedPost, Event, InsertEvent } from "@shared/schema";
import crypto from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  createPost(data: Omit<InsertPost, "userId"> & { userId: string }): Promise<Post>;
  getPostById(id: string): Promise<PostWithUser | undefined>;
  getPostsByUserId(userId: string): Promise<PostWithUser[]>;
  getAllPosts(excludeReported?: boolean): Promise<PostWithUser[]>;
  reportPost(id: string): Promise<void>;

  savePost(recruiterId: string, postId: string): Promise<SavedPost>;
  unsavePost(recruiterId: string, postId: string): Promise<void>;
  getSavedPosts(recruiterId: string): Promise<PostWithUser[]>;
  getSavedPostIds(recruiterId: string): Promise<string[]>;

  createEvent(data: InsertEvent): Promise<Event>;
  getAnalytics(): Promise<{
    postCreated: number;
    postViewed: number;
    postSaved: number;
    profileViewed: number;
    saveRate: number;
    profileCtr: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return user;
  }

  async createUser(data: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(data).returning();
    return user;
  }

  async createPost(data: Omit<InsertPost, "userId"> & { userId: string }): Promise<Post> {
    const [post] = await db.insert(posts).values(data).returning();
    return post;
  }

  async getPostById(id: string): Promise<PostWithUser | undefined> {
    const result = await db
      .select({
        post: posts,
        user: {
          id: users.id,
          name: users.name,
          username: users.username,
          school: users.school,
          headline: users.headline,
        },
      })
      .from(posts)
      .innerJoin(users, eq(posts.userId, users.id))
      .where(eq(posts.id, id))
      .limit(1);

    if (result.length === 0) return undefined;
    return { ...result[0].post, user: result[0].user };
  }

  async getPostsByUserId(userId: string): Promise<PostWithUser[]> {
    const result = await db
      .select({
        post: posts,
        user: {
          id: users.id,
          name: users.name,
          username: users.username,
          school: users.school,
          headline: users.headline,
        },
      })
      .from(posts)
      .innerJoin(users, eq(posts.userId, users.id))
      .where(eq(posts.userId, userId))
      .orderBy(desc(posts.createdAt));

    return result.map((r) => ({ ...r.post, user: r.user }));
  }

  async getAllPosts(excludeReported = true): Promise<PostWithUser[]> {
    const conditions = excludeReported
      ? [sql`${posts.reportsCount} < 3`]
      : [];

    const result = await db
      .select({
        post: posts,
        user: {
          id: users.id,
          name: users.name,
          username: users.username,
          school: users.school,
          headline: users.headline,
        },
      })
      .from(posts)
      .innerJoin(users, eq(posts.userId, users.id))
      .where(conditions.length > 0 ? conditions[0] : undefined)
      .orderBy(desc(posts.createdAt));

    return result.map((r) => ({ ...r.post, user: r.user }));
  }

  async reportPost(id: string): Promise<void> {
    await db
      .update(posts)
      .set({ reportsCount: sql`${posts.reportsCount} + 1` })
      .where(eq(posts.id, id));
  }

  async savePost(recruiterId: string, postId: string): Promise<SavedPost> {
    const [saved] = await db
      .insert(savedPosts)
      .values({ recruiterId, postId })
      .onConflictDoNothing()
      .returning();
    return saved;
  }

  async unsavePost(recruiterId: string, postId: string): Promise<void> {
    await db
      .delete(savedPosts)
      .where(and(eq(savedPosts.recruiterId, recruiterId), eq(savedPosts.postId, postId)));
  }

  async getSavedPosts(recruiterId: string): Promise<PostWithUser[]> {
    const result = await db
      .select({
        post: posts,
        user: {
          id: users.id,
          name: users.name,
          username: users.username,
          school: users.school,
          headline: users.headline,
        },
      })
      .from(savedPosts)
      .innerJoin(posts, eq(savedPosts.postId, posts.id))
      .innerJoin(users, eq(posts.userId, users.id))
      .where(eq(savedPosts.recruiterId, recruiterId))
      .orderBy(desc(savedPosts.createdAt));

    return result.map((r) => ({ ...r.post, user: r.user }));
  }

  async getSavedPostIds(recruiterId: string): Promise<string[]> {
    const result = await db
      .select({ postId: savedPosts.postId })
      .from(savedPosts)
      .where(eq(savedPosts.recruiterId, recruiterId));

    return result.map((r) => r.postId);
  }

  async createEvent(data: InsertEvent): Promise<Event> {
    const [event] = await db.insert(events).values(data).returning();
    return event;
  }

  async getAnalytics(): Promise<{
    postCreated: number;
    postViewed: number;
    postSaved: number;
    profileViewed: number;
    saveRate: number;
    profileCtr: number;
  }> {
    const counts = await db
      .select({
        type: events.type,
        count: sql<number>`count(*)::int`,
      })
      .from(events)
      .groupBy(events.type);

    const countMap: Record<string, number> = {};
    for (const c of counts) {
      countMap[c.type] = c.count;
    }

    const postCreated = countMap["post_created"] || 0;
    const postViewed = countMap["post_viewed"] || 0;
    const postSaved = countMap["post_saved"] || 0;
    const profileViewed = countMap["profile_viewed"] || 0;

    const saveRate = postViewed > 0 ? (postSaved / postViewed) * 100 : 0;
    const profileCtr = postViewed > 0 ? (profileViewed / postViewed) * 100 : 0;

    return { postCreated, postViewed, postSaved, profileViewed, saveRate, profileCtr };
  }
}

export const storage = new DatabaseStorage();
