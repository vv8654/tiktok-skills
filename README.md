# TikTok Skills

  A skill-based proof-of-work feed where students post short skill demonstration videos to showcase their abilities for internship recruitment.

  ## The Problem

  Resumes don't show what students can actually do. Recruiters reviewing hundreds of applications have no way to see real skills in action, and students have no dedicated channel to prove their abilities beyond bullet points.

  ## How It Works

  **For Students:**
  - Create a profile with your school, graduation year, and top skills
  - Post short skill demonstration videos (YouTube links) with categories, tags, and optional proof-of-work badges
  - Link evidence (GitHub repos, Figma files, live demos) to verify your work
  - Share your public profile URL on LinkedIn or your resume

  **For Recruiters:**
  - Browse a feed of student skill videos
  - Filter by category (Coding, Design, Data, Product) and search by tags
  - Save top candidates and organize them by student
  - View analytics on engagement: save rates, profile click-through rates, and more

  ## Tech Stack

  - **Frontend:** React + Vite, TailwindCSS, shadcn/ui, wouter routing
  - **Backend:** Express.js + TypeScript
  - **Database:** PostgreSQL with Drizzle ORM
  - **Auth:** Session-based authentication with bcrypt password hashing
  - **Security:** Role-based API authorization, Zod request validation, secure httpOnly cookies

  ## Project Structure

  ```
  client/
    src/
      pages/          # Landing, Login, Register, Dashboard, Feed, Analytics, etc.
      components/     # NavHeader, PostCard, shadcn/ui components
      lib/            # Auth context, query client, utilities
  server/
    routes.ts         # All API endpoints
    storage.ts        # Database storage interface
    db.ts             # Database connection
    seed.ts           # Seed data with test accounts
  shared/
    schema.ts         # Drizzle data models + Zod validation schemas
  ```

  ## Features

  - **Two-sided platform** — Students and recruiters have separate dashboards and permissions
  - **Proof badges** — Students can link evidence (GitHub, Figma, live demos) to earn a verified badge on their posts
  - **Category filtering** — Recruiters can filter posts by Coding, Design, Data, Product, or Other
  - **Tag search** — Search posts by skill tags
  - **Save & organize** — Recruiters save posts and view them grouped by student
  - **Analytics dashboard** — Platform-wide engagement metrics including save rate and profile CTR
  - **Role-based access control** — API endpoints are locked by user role (student vs. recruiter)
  - **Reporting** — Flag inappropriate content

  ## Getting Started

  ### Prerequisites

  - Node.js 20+
  - PostgreSQL database

  ### Installation

  ```bash
  npm install
  ```

  ### Environment Variables

  | Variable | Description |
  |----------|-------------|
  | `DATABASE_URL` | PostgreSQL connection string |
  | `SESSION_SECRET` | Secret key for session encryption |

  ### Run Development Server

  ```bash
  npm run dev
  ```

  This starts both the Express backend and Vite frontend on the same port.

  ### Seed the Database

  The app automatically seeds test data on first run:

  | Role | Email | Password |
  |------|-------|----------|
  | Student | sarah@mit.edu | password123 |
  | Student | marcus@stanford.edu | password123 |
  | Recruiter | jamie@techcorp.com | password123 |

  ## API Endpoints

  ### Auth
  - `POST /api/auth/register` — Register a new user
  - `POST /api/auth/login` — Log in
  - `POST /api/auth/logout` — Log out
  - `GET /api/auth/me` — Get current user

  ### Posts
  - `GET /api/posts` — List all posts
  - `GET /api/posts/:id` — Get a single post
  - `POST /api/posts` — Create a post (students only)
  - `POST /api/posts/:id/report` — Report a post

  ### Users
  - `GET /api/users/:username` — Get public profile
  - `GET /api/users/:username/posts` — Get posts by user

  ### Recruiter
  - `GET /api/saved-posts` — Get saved posts (recruiters only)
  - `POST /api/saved-posts` — Save a post
  - `DELETE /api/saved-posts/:postId` — Unsave a post
  - `GET /api/analytics` — Engagement analytics

  ## License

  MIT
  