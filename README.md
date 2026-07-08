# NoticeBoard

A modern, full‑stack **Notice Board** web application that demonstrates CRUD operations with **Next.js (Pages Router)**, **Prisma**, **Neon PostgreSQL**, and **Tailwind CSS**, deployed on **Vercel**.

---

## Tech Stack
- **Framework**: Next.js (Pages Router) – server‑side rendering & API routes
- **ORM**: Prisma 7
- **Database**: Neon (PostgreSQL‑compatible cloud DB) – free tier
- **Styling**: Tailwind CSS v4
- **Hosting**: Vercel (Hobby tier)

---

## How to Run Locally
```bash
# 1. Clone the repository
git clone <REPOSITORY_URL>
cd notice-board

# 2. Install dependencies
npm install

# 3. Create a .env file
#    Obtain a DATABASE_URL from Neon (or another provider) and add it:
#    DATABASE_URL="postgresql://<user>:<password>@<host>/<db>?sslmode=require"
cp .env.example .env   # if an example file exists

# 4. Generate Prisma client
npx prisma generate

# 5. Run migrations (creates the Notice table)
npx prisma migrate dev --name init

# 6. Start the development server
npm run dev

# 7. Open your browser
http://localhost:3000
```

---

## Features
- **Create** a new notice with title, body, category, priority, publish date, and optional image URL.
- **Read** all notices on the homepage, displayed as responsive cards.
- **Update** existing notices via a dedicated edit page.
- **Delete** notices with a confirmation modal to prevent accidental removal.
- **Urgent** notices are automatically sorted to the top (Prisma `orderBy: [{ priority: "desc" }, { createdAt: "desc" }]`).
- Red **Urgent** badge and pulsing beacon for visual emphasis.
- Fully responsive layout – cards adapt from mobile to desktop.
- Server‑side validation in API routes under `pages/api/`.
- Optional image preview when an image URL is supplied.

---

## API Routes
| Route | Method | Purpose |
|-------|--------|---------|
| `/api/notices` | **GET** | Fetch all notices ordered by priority (Urgent first) and creation date |
| `/api/notices` | **POST** | Create a new notice (validation performed server‑side) |
| `/api/notices/[id]` | **GET** | Retrieve a single notice (used for edit page pre‑fill) |
| `/api/notices/[id]` | **PUT** | Update an existing notice |
| `/api/notices/[id]` | **DELETE** | Delete a notice (requires confirmation on the client) |
| `/api/notices/seed` | **POST** | Populate the database with mock data for quick demo/testing |

---

## One Thing I'd Improve With More Time
- Add **pagination** or infinite scrolling for large notice lists to keep the UI snappy.
- Implement **user authentication** so that only authorized administrators can create, edit, or delete notices.
- Replace the optional image URL field with a proper **cloud‑storage upload** (e.g., Cloudinary or S3) to handle binary files securely.

---

## AI Usage
This project was built with AI assistance. **Claude** was used to scaffold the Prisma schema, generate the initial API route boilerplate, and suggest Tailwind utilities for the UI. All generated code was reviewed, refined, and integrated manually. The AI also helped troubleshoot hydration mismatches and improve accessibility. The final styling, form logic, and deployment configuration were written by me with intermittent AI prompts for debugging.

---

## Live Demo
[YOUR VERCEL URL]

---

*Happy coding!*
