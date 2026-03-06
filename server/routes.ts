import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import { storage } from "./storage";
import { registerSchema, loginSchema, createPostSchema } from "@shared/schema";
import bcrypt from "bcryptjs";
import { z } from "zod";

declare module "express-session" {
  interface SessionData {
    userId: string;
    userRole: string;
  }
}

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
}

function requireRole(role: "student" | "recruiter") {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    if (req.session.userRole !== role) {
      return res.status(403).json({ message: "Forbidden" });
    }
    next();
  };
}

const eventSchema = z.object({
  type: z.enum(["post_created", "post_viewed", "post_saved", "profile_viewed"]),
  userId: z.string().optional().nullable(),
  postId: z.string().optional().nullable(),
  metadata: z.any().optional().nullable(),
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const MemoryStore = (await import("memorystore")).default(session);

  app.use(
    session({
      secret: process.env.SESSION_SECRET!,
      resave: false,
      saveUninitialized: false,
      store: new MemoryStore({ checkPeriod: 86400000 }),
      cookie: {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: "lax",
      },
    })
  );

  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const data = registerSchema.parse(req.body);

      const existingEmail = await storage.getUserByEmail(data.email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already in use" });
      }

      const existingUsername = await storage.getUserByUsername(data.username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username already taken" });
      }

      const user = await storage.createUser({
        role: data.role,
        email: data.email,
        passwordHash: await hashPassword(data.password),
        name: data.name,
        username: data.username,
        school: data.school || null,
        gradYear: data.gradYear || null,
        headline: data.headline || null,
        topSkills: data.topSkills || null,
      });

      req.session.userId = user.id;
      req.session.userRole = user.role;
      return res.json({ ...user, passwordHash: undefined });
    } catch (err: any) {
      return res.status(400).json({ message: err.message });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const data = loginSchema.parse(req.body);
      const user = await storage.getUserByEmail(data.email);

      if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const isValid = await comparePassword(data.password, user.passwordHash);
      if (!isValid) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      req.session.userId = user.id;
      req.session.userRole = user.role;
      return res.json({ ...user, passwordHash: undefined });
    } catch (err: any) {
      return res.status(400).json({ message: err.message });
    }
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    req.session.destroy(() => {
      res.json({ ok: true });
    });
  });

  app.get("/api/auth/me", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    return res.json({ ...user, passwordHash: undefined });
  });

  app.get("/api/users/:username", async (req: Request, res: Response) => {
    const user = await storage.getUserByUsername(req.params.username);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.json({ ...user, passwordHash: undefined });
  });

  app.get("/api/users/:username/posts", async (req: Request, res: Response) => {
    const user = await storage.getUserByUsername(req.params.username);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const userPosts = await storage.getPostsByUserId(user.id);
    return res.json(userPosts);
  });

  app.get("/api/posts/mine", requireAuth, async (req: Request, res: Response) => {
    const userPosts = await storage.getPostsByUserId(req.session.userId!);
    return res.json(userPosts);
  });

  app.get("/api/posts", async (_req: Request, res: Response) => {
    const allPosts = await storage.getAllPosts(true);
    return res.json(allPosts);
  });

  app.get("/api/posts/:id", async (req: Request, res: Response) => {
    const post = await storage.getPostById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    return res.json(post);
  });

  app.post("/api/posts", requireRole("student"), async (req: Request, res: Response) => {
    try {
      const data = createPostSchema.parse(req.body);
      const post = await storage.createPost({
        ...data,
        userId: req.session.userId!,
        evidenceUrl: data.evidenceUrl || null,
        tags: data.tags || null,
      });

      await storage.createEvent({
        type: "post_created",
        userId: req.session.userId!,
        postId: post.id,
        metadata: null,
      });

      return res.json(post);
    } catch (err: any) {
      return res.status(400).json({ message: err.message });
    }
  });

  app.post("/api/posts/:id/report", requireAuth, async (req: Request, res: Response) => {
    const post = await storage.getPostById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    await storage.reportPost(req.params.id);
    return res.json({ ok: true });
  });

  app.get("/api/saved-posts", requireRole("recruiter"), async (req: Request, res: Response) => {
    const saved = await storage.getSavedPosts(req.session.userId!);
    return res.json(saved);
  });

  app.get("/api/saved-posts/ids", requireRole("recruiter"), async (req: Request, res: Response) => {
    const ids = await storage.getSavedPostIds(req.session.userId!);
    return res.json(ids);
  });

  app.post("/api/saved-posts", requireRole("recruiter"), async (req: Request, res: Response) => {
    const { postId } = req.body;
    if (!postId) {
      return res.status(400).json({ message: "postId required" });
    }
    const saved = await storage.savePost(req.session.userId!, postId);
    return res.json(saved);
  });

  app.delete("/api/saved-posts/:postId", requireRole("recruiter"), async (req: Request, res: Response) => {
    await storage.unsavePost(req.session.userId!, req.params.postId);
    return res.json({ ok: true });
  });

  app.post("/api/events", requireAuth, async (req: Request, res: Response) => {
    try {
      const data = eventSchema.parse(req.body);
      const event = await storage.createEvent({
        type: data.type,
        userId: data.userId || null,
        postId: data.postId || null,
        metadata: data.metadata || null,
      });
      return res.json(event);
    } catch (err: any) {
      return res.status(400).json({ message: err.message });
    }
  });

  app.get("/api/analytics", requireRole("recruiter"), async (_req: Request, res: Response) => {
    const analytics = await storage.getAnalytics();
    return res.json(analytics);
  });

  return httpServer;
}
