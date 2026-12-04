# DevNotes – Full-Stack Tech Blog

**CS4032 Web Programming – Semester Project (Full-Stack Next.js Application)**

- **Group number:** G22
- **Topic:** 51 – Tech blog (continued from Assignment 3)

| Member | Roll number |
| --- | --- |
| Muhammad Abubaker | 24I-2024 |
| Muhammad Saim | 24I-2064 |
| Muhammad Ali | 24I-2089 |

## Description

DevNotes is the Assignment 3 tech blog turned into a full-stack app. The mock data in `data/*.ts` was replaced by a MongoDB database accessed through Prisma. Visitors can read, search and filter posts. Logged-in readers can comment and bookmark posts. Authors write and manage their own posts, and admins run the whole site: every post, user roles, comment moderation and contact messages.

**Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Prisma 6, MongoDB, Auth.js v5 (`next-auth@5`), bcrypt (`bcryptjs`), Zod.

## Roles

| Role | Can do |
| --- | --- |
| Visitor (logged out) | Browse, search, filter and read published posts; send a contact message; register |
| **USER** | Everything above, plus: comment, edit and delete **own** comments, bookmark posts, see own dashboard |
| **AUTHOR** (third role, bonus) | Everything a USER can, plus: write posts, save drafts, edit, publish and delete **only their own** posts (`/dashboard/posts`) |
| **ADMIN** | Everything, plus: `/admin` dashboard, edit, publish and delete **any** post, change user roles, delete any comment, read contact messages |

Roles are stored in the database (`User.role`, enum `USER | AUTHOR | ADMIN`).

## Setup

You need Node.js 20+ and a MongoDB database. Prisma needs MongoDB to run as a **replica set**:

- **MongoDB Atlas (easiest):** create a free M0 cluster. It is already a replica set. Copy its connection string.
- **Local MongoDB / Compass:** start the server as a single-node replica set, then initialise it once:
  ```bash
  mongod --replSet rs0 --dbpath ./mongo-data
  ```
  ```bash
  mongosh --eval "rs.initiate()"
  ```

Then:

```bash
npm install
```

```bash
cp .env.example .env
```

Edit `.env`: set `DATABASE_URL` and `AUTH_SECRET`. You can generate a secret with `npx auth secret`.

```bash
npx prisma db push
```

```bash
npx prisma db seed
```

```bash
npm run dev
```

Open http://localhost:3000.

> **About migrations:** the project spec lists both MongoDB and `prisma migrate dev`. Prisma Migrate only works with SQL databases. With MongoDB, `npx prisma db push` takes its place: it creates the collections and indexes from `prisma/schema.prisma`. This is explained in `prisma/migrations/README.md`.

Other scripts: `npm run build`, `npm start`, `npm run lint`, `npm run db:studio` (Prisma Studio).

## Test logins (created by the seed)

| Role | Email | Password |
| --- | --- | --- |
| ADMIN | admin@test.com | Admin@123 |
| USER | user@test.com | User@123 |
| AUTHOR | author@test.com | Author@123 |

More seeded accounts: authors `bilal.ahmed@devnotes.dev`, `sara.malik@devnotes.dev`, `usman.tariq@devnotes.dev` and `hira.javed@devnotes.dev` (password `Author@123`), and readers such as `hamza@devnotes.dev` (password `User@123`).

The seed creates 14 users, 17 posts (16 from Assignment 3 plus 1 draft), 20 tags, 9 comments, 3 bookmarks and 2 contact messages.

## Pages

| Route | Access | What it shows |
| --- | --- | --- |
| `/` | Public | Hero, the 3 latest posts, all tags (from the DB) |
| `/posts` | Public | Posts with search, tag filter, sort and pagination (`?q=&tag=&sort=&page=`) |
| `/posts/[id]` | Public | Post detail by slug, comments, bookmark button; drafts give a 404 unless you are the owner or an admin |
| `/about` | Public | About the blog and its writers |
| `/contact` | Public | Contact form; messages are saved to the DB |
| `/login`, `/register` | Logged out only | Login and register forms. Logged-in users are redirected to their dashboard |
| `/dashboard` | Login | Overview with your own counts |
| `/dashboard/bookmarks` | Login | Your bookmarked posts |
| `/dashboard/comments` | Login | Your comments |
| `/dashboard/comments/[id]` | Login (owner) | Edit one of **your** comments. Someone else's id shows a 404 |
| `/dashboard/posts` | AUTHOR, ADMIN | Your posts (publish, unpublish, delete) |
| `/dashboard/posts/new` | AUTHOR, ADMIN | Write a post |
| `/dashboard/posts/[id]/edit` | AUTHOR (owner), ADMIN | Edit a post. Another author's post id shows a 404 |
| `/admin` | ADMIN | Site statistics, newest users |
| `/admin/posts` | ADMIN | Every post, including drafts |
| `/admin/users` | ADMIN | Users and role changes |
| `/admin/comments` | ADMIN | Comment moderation |
| `/admin/messages` | ADMIN | Contact messages (mark read, delete) |
| `/forbidden` | – | 403 page shown to non-admins who open `/admin/*` |

## API endpoints

All errors use the shape `{ "error": "message" }`. Validation errors add `details` with one message per field. Status codes: 200/201 success, 400 invalid input, 401 not logged in, 403 wrong role or not the owner, 404 not found, 409 duplicate email, 500 server error. A Postman collection is in `docs/DevNotes.postman_collection.json`.

| Method | Path | Auth | Role | Request body | Response |
| --- | --- | --- | --- | --- | --- |
| GET | `/api/posts?q=&tag=&sort=&page=&limit=` | No | – | – | `{ posts[], total, page, limit, totalPages }` |
| POST | `/api/posts` | Yes | AUTHOR, ADMIN | `{ title, excerpt, content, coverImage, tags[], published }` | 201 + created post |
| GET | `/api/posts/[id]` | No | – (drafts: owner or ADMIN) | – | Post |
| PATCH | `/api/posts/[id]` | Yes | Owner AUTHOR, or ADMIN | Any post fields | Updated post |
| DELETE | `/api/posts/[id]` | Yes | Owner AUTHOR, or ADMIN | – | `{ message }` |
| GET | `/api/posts/[id]/comments` | No | – | – | Comment[] |
| POST | `/api/posts/[id]/comments` | Yes | Any | `{ text }` | 201 + comment |
| POST | `/api/posts/[id]/bookmark` | Yes | Any | – | 201 `{ postId, bookmarked: true }` |
| DELETE | `/api/posts/[id]/bookmark` | Yes | Any | – | `{ postId, bookmarked: false }` |
| PATCH | `/api/comments/[id]` | Yes | Comment owner | `{ text }` | Updated comment |
| DELETE | `/api/comments/[id]` | Yes | Comment owner, or ADMIN | – | `{ message }` |
| GET | `/api/tags` | No | – | – | `[{ id, name, postCount }]` |
| POST | `/api/register` | No | – | `{ name, email, password, confirmPassword }` | 201 `{ id, name, email, role, createdAt }` |
| GET | `/api/me` | Yes | Any | – | Own profile (no password hash) |
| GET | `/api/me/bookmarks` | Yes | Any | – | Own bookmarked posts |
| GET | `/api/admin/users?role=` | Yes | ADMIN | – | User[] (no password hashes) |
| PATCH | `/api/admin/users/[id]` | Yes | ADMIN | `{ role }` | Updated user |
| GET | `/api/contact` | Yes | ADMIN | – | ContactMessage[] |
| POST | `/api/contact` | No | – | `{ name, email, subject, message }` | 201 `{ id, subject, createdAt }` |
| GET/POST | `/api/auth/*` | – | – | Auth.js (sign in, sign out, session) | – |

## How security works

1. **`proxy.ts`** is the first check. It reads the signed session cookie (JWT) and:
   - sends logged-out users who open `/dashboard/*` or `/admin/*` to `/login?callbackUrl=<page>`;
   - sends logged-in users away from `/login` and `/register`, to `/admin` for admins and `/dashboard` for everyone else;
   - shows the 403 page (`/forbidden`, status 403) to non-admins who open `/admin/*`.
2. **Every Server Component, Server Action and Route Handler checks again** using `lib/session.ts` (`getCurrentUser`, `requireUser`, `requireRole`) or `lib/api.ts` (`requireApiUser`). These load the user from the database, so a role change or a deleted account takes effect straight away.
3. **Ownership:** queries filter by the logged-in user's id (for example `findFirst({ where: { id, authorId: user.id } })`). Changing an id in the URL gives a 404 instead of someone else's record. The API returns 403.
4. **Passwords** are hashed with bcrypt (10 rounds) and never selected in responses. Prisma `select` is used everywhere.
5. **Validation:** every form and API body is checked with Zod (`lib/validation.ts`). The `callbackUrl` is checked so it cannot redirect to another site.
6. **Errors:** `error.tsx` / `global-error.tsx` show friendly pages, and the API returns a generic 500 message. Stack traces are only logged on the server.
7. **Secrets** live in `.env`, which is git-ignored. `.env.example` lists every variable with placeholder values.

## Project structure

```text
app/                 routes (pages, layouts, loading.tsx, error.tsx)
app/api/             Route Handlers (REST API)
app/actions/         Server Actions ("use server"): auth, posts, comments, bookmarks, admin, contact
components/          reusable UI components
lib/prisma.ts        the single shared Prisma Client
lib/auth.ts          Auth.js setup (Credentials + optional GitHub)
lib/auth.config.ts   database-free auth settings shared with proxy.ts
lib/session.ts       server-side session and role checks
lib/validation.ts    Zod schemas
lib/posts.ts         post queries and permission helpers
prisma/schema.prisma Prisma schema (5 models)
prisma/seed.ts       seed script (seed-data.ts holds the old A3 mock data)
proxy.ts             first-line route protection
docs/erd.png         ERD
docs/DevNotes.postman_collection.json  API collection
```

**Database (see `docs/erd.png`):** `User`, `Post`, `Tag`, `Comment` and `ContactMessage`.
- One-to-many: User → Posts, User → Comments, Post → Comments, User → ContactMessages.
- Many-to-many: Post ↔ Tag, and User ↔ Post for bookmarks.

**Server Actions:** register, login, logout, create, update and delete post, toggle publish, add, edit and delete comment, toggle bookmark, change role, mark message as read, delete message, send contact message. Forms show their feedback with `useActionState` and `useFormStatus`.

**Client Components** (only where they are needed): `PostFilters` (search, sort and tag state), `CommentForm` (live character counter, action state), `PostForm` (cover image preview), `LoginForm`, `RegisterForm`, `ContactForm`, `CommentEditForm` (action state), `SubmitButton` (`useFormStatus`), `ConfirmSubmit` (`confirm()` dialog), and `ErrorState` (error boundaries must be client components).

## Bonus features

| Bonus | Status |
| --- | --- |
| Third role with its own pages and permissions (AUTHOR) | Done |
| OAuth login (GitHub) | Built in. It switches on when `AUTH_GITHUB_ID` and `AUTH_GITHUB_SECRET` are set in `.env`. The callback URL is `http://localhost:3000/api/auth/callback/github` |
| Deployed on Vercel | Done. Hosted on Vercel with a MongoDB Atlas database (`DATABASE_URL` and `AUTH_SECRET` are set in the Vercel environment variables). Link below |

## Contribution

| Member | What they built |
| --- | --- |
| Muhammad Abubaker | Project setup and dependencies (`package.json`, `next.config.ts`, `.env.example`), Prisma schema, shared client (`lib/prisma.ts`), seed script and ERD, Auth.js setup (`lib/auth.ts`, `lib/auth.config.ts`), session and role helpers (`lib/session.ts`), Zod validation (`lib/validation.ts`), `proxy.ts`, register, login and logout (pages, Server Actions, `/api/register`, `/api/auth`), root layout, Navbar, Footer, Button, PageHeader, auth form components, README |
| Muhammad Saim | Post queries and permission helpers (`lib/posts.ts`, `lib/images.ts`, `lib/api.ts`), posts API (`/api/posts`, `/api/posts/[id]`, `/api/tags`), post Server Actions, AUTHOR dashboard (`/dashboard/posts`, new and edit), PostForm and PostTable, posts listing with search, filter, sort and pagination, post detail page, home and about pages, PostCard, TagBadge, PostFilters, Pagination, SearchBar, SortSelect, EmptyState |
| Muhammad Ali | Comments API (`/api/comments/[id]`, `/api/posts/[id]/comments`), bookmarks API, contact API, `/api/me`, `/api/admin/*`, comment, bookmark, contact and admin Server Actions, user dashboard (`/dashboard`, bookmarks, comments), admin area (`/admin/*`), contact page, 403, 404 and error pages, comment, bookmark, contact and dashboard components, Postman collection |

## Links

- **Repository:** https://github.com/Abubaker0b111/devnotes-tech-blog
- **Video demo:** (add Google Drive link: Anyone with the link, Viewer)
- **Live deployment:** https://devnotes-tech-blog.vercel.app/

## AI tools used

Claude (Anthropic) helped build the Assignment 3 frontend and convert it into this full-stack app: the Prisma schema, seed script, Auth.js setup, proxy, Route Handlers, Server Actions, the dashboard and admin pages, and this README. Every member has reviewed the code and can explain the parts they present.