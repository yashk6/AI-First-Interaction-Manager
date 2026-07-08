# Campus Announcement Notice Board

A premium, full-stack Notice Board web application with full CRUD (Create, Read, Update, Delete) capabilities. Built using Next.js (Pages Router), TypeScript, Prisma ORM 7, PostgreSQL (hosted on Neon), and styled with pure Tailwind CSS.

Features include real-time keyword filtering, category-based announcement tabs, image previewing, a responsive mobile-first grid, and database-level priority sorting (ensuring Urgent announcements always float to the top).

---

## Technical Stack
- **Framework**: Next.js 16 (Pages Router)
- **Database**: PostgreSQL (Neon Serverless)
- **ORM**: Prisma 7 (using the new driver adapter architecture for maximum performance)
- **Styling**: Tailwind CSS v4 (with full dark mode/light mode adaptive color palette)
- **Language**: TypeScript

---

## Getting Started

Follow these steps to run the Notice Board project locally on your machine.

### 1. Prerequisites
Ensure you have **Node.js (v20+)** and **npm** installed.

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Environment Variables
Create a `.env` file in the root directory and define the following PostgreSQL connection strings:

```env
# Connection URL used by the Prisma Client at runtime
DATABASE_URL="postgresql://neondb_owner:npg_X5vqJpf2Vuma@ep-late-credit-atyk7b1f.c-9.us-east-1.aws.neon.tech/neondb?sslmode=require&pgbouncer=true&connect_timeout=15"

# Direct Connection URL used for migrations and database schema updates
DIRECT_URL="postgresql://neondb_owner:npg_X5vqJpf2Vuma@ep-late-credit-atyk7b1f.c-9.us-east-1.aws.neon.tech/neondb?sslmode=require"
```

### 4. Database Migrations
Run the Prisma migrations to sync the schema with your database:
```bash
npx prisma migrate dev --name init
```
Generate the Prisma Client code:
```bash
npx prisma generate
```

### 5. Run the Development Server
```bash
npm run dev
```

The application will be accessible at: **[http://localhost:3000](http://localhost:3000)**

---

## Future Improvements

Given more time, here are the key enhancements we would add:
1. **Direct Image File Uploads**: Integrate Vercel Blob or AWS S3 to support uploading notice images directly from the user's device rather than relying on pasting image URLs.
2. **User Authentication & Role Management**: Implement NextAuth.js or Clerk to ensure only authenticated administrative staff can create, edit, or delete notices, while students have read-only access.
3. **Pagination & Infinite Scrolling**: Add database-level pagination to prevent slow loading times when the board contains hundreds of announcements.
4. **Rich-Text Editor**: Replace the plain notice body textarea with a rich-text editor (e.g., TipTap or Quill) to allow formatted notices with lists, bold text, and inline links.

---

## AI Usage Statement

This application was developed collaboratively with **Antigravity**, an AI pair-programming assistant. 

The AI was utilized for:
- **Scaffolding and Configuration**: Setting up the Next.js pages router layout, configuring Tailwind CSS v4 directives, and structuring the initial file layout.
- **Database Modeling and Migration**: Writing the Prisma schema, and configuring the root-level `prisma.config.ts` required for migrations in Prisma 7.
- **API Endpoint Architecture**: Designing the server-side API routes under `pages/api/` with robust, server-side data validation.
- **Troubleshooting & Adaptations**: Resolving dependency issues during development and migrating the database connection architecture to use Prisma 7's mandatory PG driver adapter (`@prisma/adapter-pg` & `pg`).
- **UI/UX Design**: Writing clean, component-focused React code styled with Tailwind CSS, including responsive grid cards, glassmorphic headers, and confirmation modals.
