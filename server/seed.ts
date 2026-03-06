import { db } from "./db";
import { users, posts, savedPosts, events } from "@shared/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function seedDatabase() {
  const existingUsers = await db.select().from(users).limit(1);
  if (existingUsers.length > 0) {
    console.log("Database already seeded, skipping...");
    return;
  }

  console.log("Seeding database...");

  const hashedPw = await hashPassword("password123");

  const [student1] = await db.insert(users).values({
    role: "student",
    email: "sarah@mit.edu",
    passwordHash: hashedPw,
    name: "Sarah Chen",
    username: "sarahchen",
    school: "MIT",
    gradYear: 2026,
    headline: "CS student building AI-powered tools",
    topSkills: "Python, Machine Learning, React, TypeScript",
  }).returning();

  const [student2] = await db.insert(users).values({
    role: "student",
    email: "marcus@stanford.edu",
    passwordHash: hashedPw,
    name: "Marcus Rivera",
    username: "marcusr",
    school: "Stanford",
    gradYear: 2027,
    headline: "Product designer who codes",
    topSkills: "Figma, React, Node.js, UI/UX Design",
  }).returning();

  const [recruiter1] = await db.insert(users).values({
    role: "recruiter",
    email: "jamie@techcorp.com",
    passwordHash: hashedPw,
    name: "Jamie Thompson",
    username: "jamiet",
    school: null,
    gradYear: null,
    headline: null,
    topSkills: null,
  }).returning();

  const [post1] = await db.insert(posts).values({
    userId: student1.id,
    videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    title: "Building a Neural Network from Scratch",
    description: "Walk-through of implementing a neural network in Python without any frameworks. Covers backpropagation, gradient descent, and training on MNIST.",
    category: "Coding",
    proofBadge: true,
    evidenceUrl: "https://github.com/sarahchen/neural-net",
    tags: "python, machine-learning, neural-network, AI",
  }).returning();

  const [post2] = await db.insert(posts).values({
    userId: student1.id,
    videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    title: "React Dashboard: Real-time Analytics",
    description: "Built a real-time analytics dashboard using React, WebSockets, and D3.js. Shows live user metrics and engagement data.",
    category: "Coding",
    proofBadge: true,
    evidenceUrl: "https://github.com/sarahchen/analytics-dash",
    tags: "react, typescript, d3, websockets",
  }).returning();

  const [post3] = await db.insert(posts).values({
    userId: student1.id,
    videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    title: "Data Pipeline for Twitter Sentiment",
    description: "End-to-end data pipeline that collects tweets, runs sentiment analysis with BERT, and visualizes trends.",
    category: "Data",
    proofBadge: false,
    evidenceUrl: null,
    tags: "python, NLP, data-engineering, BERT",
  }).returning();

  const [post4] = await db.insert(posts).values({
    userId: student2.id,
    videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    title: "Redesigning a Banking App UX",
    description: "Full case study of redesigning a mobile banking app. From user research to high-fidelity prototypes in Figma.",
    category: "Design",
    proofBadge: true,
    evidenceUrl: "https://figma.com/file/marcusr/banking-redesign",
    tags: "figma, UI/UX, mobile, fintech",
  }).returning();

  const [post5] = await db.insert(posts).values({
    userId: student2.id,
    videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    title: "Building a Product Spec Document",
    description: "How I write product specs that engineering teams love. Covers PRDs, user stories, and acceptance criteria.",
    category: "Product",
    proofBadge: false,
    evidenceUrl: null,
    tags: "product-management, PRD, agile",
  }).returning();

  const [post6] = await db.insert(posts).values({
    userId: student2.id,
    videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    title: "Full-Stack E-commerce with Next.js",
    description: "Complete walkthrough of building a Stripe-integrated e-commerce store with Next.js, Prisma, and Tailwind.",
    category: "Coding",
    proofBadge: true,
    evidenceUrl: "https://github.com/marcusr/ecommerce-next",
    tags: "nextjs, stripe, prisma, tailwind",
  }).returning();

  await db.insert(savedPosts).values([
    { recruiterId: recruiter1.id, postId: post1.id },
    { recruiterId: recruiter1.id, postId: post4.id },
    { recruiterId: recruiter1.id, postId: post6.id },
  ]);

  await db.insert(events).values([
    { type: "post_created", userId: student1.id, postId: post1.id, metadata: null },
    { type: "post_created", userId: student1.id, postId: post2.id, metadata: null },
    { type: "post_created", userId: student1.id, postId: post3.id, metadata: null },
    { type: "post_created", userId: student2.id, postId: post4.id, metadata: null },
    { type: "post_created", userId: student2.id, postId: post5.id, metadata: null },
    { type: "post_created", userId: student2.id, postId: post6.id, metadata: null },
    { type: "post_viewed", userId: recruiter1.id, postId: post1.id, metadata: null },
    { type: "post_viewed", userId: recruiter1.id, postId: post2.id, metadata: null },
    { type: "post_viewed", userId: recruiter1.id, postId: post4.id, metadata: null },
    { type: "post_viewed", userId: recruiter1.id, postId: post6.id, metadata: null },
    { type: "post_saved", userId: recruiter1.id, postId: post1.id, metadata: null },
    { type: "post_saved", userId: recruiter1.id, postId: post4.id, metadata: null },
    { type: "post_saved", userId: recruiter1.id, postId: post6.id, metadata: null },
    { type: "profile_viewed", userId: student1.id, postId: null, metadata: null },
    { type: "profile_viewed", userId: student2.id, postId: null, metadata: null },
  ]);

  console.log("Database seeded successfully!");
  console.log("Test accounts:");
  console.log("  Student: sarah@mit.edu / password123");
  console.log("  Student: marcus@stanford.edu / password123");
  console.log("  Recruiter: jamie@techcorp.com / password123");
}
