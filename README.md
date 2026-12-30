# Grace Generation Revival Centre (GGRC) — 2027 Daily Devotional

Mobile-first Next.js (App Router + TypeScript + Tailwind CSS) devotional website and team admin editor for **Grace Generation Revival Centre (GGRC)**, built for **100% free hosting on Vercel + Supabase**.

## Features
- **Today's Devotional (`/`)**: Anchor scripture (KJV), key highlights, full teaching link, WhatsApp share bar, PDF download, and recent days.
- **Daily Devotional Page (`/devotional/[slug]`)**: Permanent shareable URL, adjustable text size (`A-` to `A++`), light/dark mode, KJV scripture block, teaching sections, reflection questions, prayer focus, previous/next day navigation, and dynamic `1200x630` Open Graph preview image for WhatsApp.
- **Archive & Search (`/archive`, `/archive/[month]`, `/topics/[topic]`)**: Client-side search via Fuse.js, month browsing, and topic filtering.
- **WhatsApp Channel (`/join`)**: Channel link and scannable QR code for church announcements.
- **Per-Day PDF (`/api/pdf/[slug]`)**: Server-rendered A4 PDF download.
- **Protected Team Admin (`/admin`)**: Pastor & Admin editor with live preview, pre-publish checklist, draft/scheduled/published workflow, and bulk JSON import (`/admin/import`).

## Quick Start (Local)
1. Install dependencies:
   ```bash
   npm install
   ```
2. Run the dev server:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:3000`.
   - Without Supabase keys, the site automatically runs against `content/seed/devotionals.json`.
   - Visit `http://localhost:3000/admin` (default local passcode: `ggrc2027`).

## Free Production Setup (Supabase + Vercel)
1. **Supabase (Free Tier)**:
   - Create a project at [supabase.com](https://supabase.com).
   - Open **SQL Editor** and run `supabase/schema.sql`.
   - In **Authentication -> Users**, create accounts for the Pastor and Admin editors.
2. **Environment Variables** (`.env.local` locally, and Vercel Project Settings in production):
   - Copy `.env.example` to `.env.local` and fill in:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - `SUPABASE_SERVICE_ROLE_KEY`
     - `ADMIN_ALLOWED_EMAILS` (comma-separated Pastor/Admin emails)
     - `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_WHATSAPP_CHANNEL_URL`, `CRON_SECRET`, `REVALIDATE_SECRET`
3. **Seed Supabase**:
   ```bash
   npm run seed
   ```
4. **Deploy to Vercel (Free Tier)**:
   - Push to GitHub and import into Vercel.
   - `vercel.json` configures the daily 6:00 AM Africa/Lagos (`05:00 UTC`) publish cron at `/api/cron/publish`.
