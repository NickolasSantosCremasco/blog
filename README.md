# Nickolas Blog

Practical articles on software development, AI, cybersecurity, entrepreneurship, and finance — built with Next.js (App Router), Prisma, and NextAuth.

Live: [nickolascremascoblog.vercel.app](https://nickolascremascoblog.vercel.app)

## Features

- **Content & Reading Experience:** Rich text editor (ReactQuill) with YouTube embed support, estimated reading time, clickable Table of Contents (TOC) generated from headings, and related posts by category/tags.
- **Technical SEO:** Dynamic `generateMetadata` for listings and posts, canonical URLs, Open Graph / Twitter cards, `BlogPosting` & `BreadcrumbList` JSON-LD, visual breadcrumbs, and an RSS feed (`/feed.xml`) with HTTP caching.
- **Security:** HTML sanitization via `sanitize-html` (allowing only safe tags and YouTube iframes), `rel="noopener noreferrer"` on external links, and backend API validation on comments (preventing user email leaks and mass assignment).
- **Auth & Comments:** Authentication with NextAuth and interactive comments powered by SWR with optimistic error handling and character limits.
- **Testing:** Unit tests for pure helper functions (`slugify`, `parseTags`, `extractYouTubeId`, `calculateReadingTime`, `extractHeadingsAndAddIds`) using Vitest.

## Tech Stack

- **Framework:** Next.js (App Router)
- **ORM / Database:** Prisma
- **Auth:** NextAuth
- **Styling:** CSS Modules (responsive with dark/light theme support)
- **Storage / Uploads:** UploadThing
- **Data Fetching:** SWR
- **Security:** `sanitize-html`
- **Testing:** Vitest
- **Analytics:** Vercel Analytics & Google Analytics

## Getting Started

1. Clone the repository and install dependencies:

```bash
npm install
Configure your environment variables in .env (database URL, NextAuth secrets, UploadThing keys, and NEXT_PUBLIC_BASE_URL).

Run the development server:

Bash
npm run dev
Open http://localhost:3000 in your browser.

Scripts
Bash
npm run dev       # Start development server
npm run build     # Build for production
npm run start     # Start production server
npm run test:run  # Run Vitest unit tests
