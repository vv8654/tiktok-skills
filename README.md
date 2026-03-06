# TikTok Skills

## Overview
A skill-based proof-of-work feed where students post short "skill videos" to showcase their abilities for internship recruitment. Two roles: Students and Recruiters.

## Tech Stack
- Express.js + TypeScript backend
- React + Vite frontend with wouter routing
- PostgreSQL with Drizzle ORM
- TailwindCSS + shadcn/ui components
- Session-based authentication (email/password)

## Project Structure
- `client/src/pages/` - All page components (landing, login, register, student-dashboard, create-post, student-profile, post-detail, recruiter-feed, recruiter-saved, recruiter-analytics)
- `client/src/components/` - Reusable components (nav-header, post-card)
- `client/src/lib/auth.tsx` - Auth context provider
- `server/routes.ts` - All API endpoints
- `server/storage.ts` - Database storage interface
- `server/db.ts` - Database connection
- `server/seed.ts` - Seed data
- `shared/schema.ts` - Data models and validation schemas

## Key Routes
- `/` - Landing page
- `/login` - Login
- `/register` - Registration (with ?role=student or ?role=recruiter)
- `/student/dashboard` - Student dashboard
- `/student/create` - Create skill video form
- `/u/:username` - Public student profile
- `/post/:id` - Post detail page
- `/recruiter/feed` - Recruiter browse feed
- `/recruiter/saved` - Saved posts
- `/recruiter/analytics` - Analytics dashboard

## API Endpoints
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Current user
- `GET /api/users/:username` - Get user by username
- `GET /api/users/:username/posts` - Get posts by username
- `GET /api/posts/mine` - Current user's posts
- `GET /api/posts` - All posts (hides reported)
- `GET /api/posts/:id` - Single post
- `POST /api/posts` - Create post
- `POST /api/posts/:id/report` - Report post
- `GET /api/saved-posts` - Saved posts
- `GET /api/saved-posts/ids` - Saved post IDs
- `POST /api/saved-posts` - Save post
- `DELETE /api/saved-posts/:postId` - Unsave post
- `POST /api/events` - Track event
- `GET /api/analytics` - Analytics data

## Test Accounts (from seed)
- Student: sarah@mit.edu / password123
- Student: marcus@stanford.edu / password123
- Recruiter: jamie@techcorp.com / password123

## Security
- Passwords hashed with bcryptjs (salt rounds: 10)
- Session-based auth with httpOnly, sameSite cookies
- SESSION_SECRET env var required (no fallback)
- Role-based authorization middleware (requireRole) on student-only and recruiter-only endpoints
- Event payloads validated with Zod schemas

## Recent Changes
- Initial build: Feb 20, 2026
- Security hardening: bcrypt passwords, role guards, Zod validation, secure cookies
