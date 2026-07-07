# StudyCircle

A full-stack Next.js app for a class to share notes, ask questions publicly, chat live,
DM each other privately, and get help from an AI study buddy (via OpenRouter).

## Features

- **Auth** — email/password signup & login (JWT stored in an httpOnly cookie).
- **Notes** — upload notes with an optional image (stored on Cloudinary), filter by subject, search.
- **Public Posts (Q&A)** — ask questions/post discussions, upvote, comment.
- **Public Class Chat** — one global live chat room (polling-based, updates every 3s).
- **Private DMs** — 1:1 direct messages between any two users.
- **AI Study Buddy** — chat with an AI (via OpenRouter) in 4 modes: Chat, Summarize, Explain, Quiz me.
- **Admin page** — basic stats + promote/demote admins, ban/unban, delete users.
- **Fully responsive** — desktop top nav, mobile bottom nav, works great on phones.

## Tech stack

- Next.js 14 (App Router, JavaScript)
- MongoDB + Mongoose
- Cloudinary (image storage)
- OpenRouter (AI)
- Tailwind CSS
- JWT auth (bcryptjs + jsonwebtoken), httpOnly cookies

## 1. Install dependencies

```bash
npm install
```

## 2. Set up environment variables

Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

| Variable | Where to get it |
|---|---|
| `MONGODB_URI` | [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) → Create a free cluster → "Connect" → "Drivers" → copy the connection string. Replace `<user>`/`<password>` with a database user you create under Database Access. |
| `JWT_SECRET` | Any long random string, e.g. run `openssl rand -hex 32` |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | [Cloudinary Dashboard](https://cloudinary.com/console) → shown right at the top under "Account Details" |
| `OPENROUTER_API_KEY` | [openrouter.ai/keys](https://openrouter.ai/keys) — create a key (there are free models available) |
| `OPENROUTER_MODEL` | Any model slug from [openrouter.ai/models](https://openrouter.ai/models). Default is a free Llama 3.1 8B model. |
| `ADMIN_EMAIL` | The email address that should automatically become an admin the moment it registers |

## 3. Run it

```bash
npm run dev
```

Visit `http://localhost:3000`. Register using the email you set as `ADMIN_EMAIL` to get
admin access (visible as an "Admin" tab in the navbar), then register your friends' accounts too.

## 4. Deploy (optional)

Works great on [Vercel](https://vercel.com):

1. Push this project to a GitHub repo.
2. Import it in Vercel.
3. Add all the same environment variables from `.env` in the Vercel project settings.
4. Deploy.

Make sure your MongoDB Atlas cluster's Network Access allows connections from anywhere
(`0.0.0.0/0`) or specifically from Vercel's IPs, otherwise the deployed app won't be able
to reach your database.

## Project structure

```
app/
  api/            → all backend routes (auth, notes, posts, chat, dm, ai, admin, upload)
  (auth)/         → login & register pages
  dashboard/      → home page after login
  notes/          → notes feed + detail page
  posts/          → public Q&A feed + detail/comments page
  chat/           → public class chat
  dm/             → DM conversation list + thread pages
  ai/             → AI study buddy chat UI
  admin/          → admin dashboard
  profile/        → edit your profile
components/       → shared UI components (Navbar, MobileNav, AuthProvider, etc.)
lib/              → mongodb, auth (JWT), cloudinary, openrouter helpers
models/           → Mongoose schemas (User, Note, Post, Comment, ChatMessage, DirectMessage)
middleware.js     → protects routes / redirects based on login state
```

## Notes on the chat & DM implementation

Public chat and DMs use short-interval polling (every 3 seconds) rather than WebSockets,
since it needs zero extra infrastructure (no separate socket server) and works out of the
box on serverless hosts like Vercel. It feels live enough for a small class group. If you
outgrow this, you could later swap it for something like Pusher or Ably without changing
the UI much — only the data-fetching logic in `app/chat/page.js` and `app/dm/[userId]/page.js`.

## Customization ideas

- Add file (PDF) uploads for notes, not just images — Cloudinary supports raw files too (`resource_type: "raw"`).
- Add push/browser notifications for new DMs.
- Add subject-based chat channels instead of a single global room.
- Let the AI Study Buddy read an uploaded note and summarize/quiz on it directly.
