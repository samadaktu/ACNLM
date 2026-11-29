# Central Library — The Reading Room

A production-quality college library management web application and digital repository built with React 18, TypeScript, Tailwind CSS, Supabase, and Radix UI.

---

## Design Principles

/*
  DESIGN NOTE: This website must NOT have a generic, AI-generated looking layout.
  No default hero + three-feature-cards template. No purple/blue gradient blobs.
  No glassmorphism, no neon, no oversaturated colours, no emoji used as icons.
  Every screen must follow the library design language defined in this file:
  paper tones, ink typography, catalogue-card motifs and restrained colour.
  If a component looks like a default UI-kit component, redesign it.
*/

### Design Concept & Philosophy: "The Reading Room"

1. **Mood**: A serene, sunlit college reading room with warm paper grain, tactile linen order, and the quiet dignity of an old reference library meeting clean modern typography.
2. **Type**: Characterful, high-contrast serif headlines in **Fraunces**; crisp, human grotesque UI body in **Instrument Sans**; and delicate catalog-card metadata in **JetBrains Mono**.
3. **Colour**: Warm tactile paper background (`#F4EFE6`) and cardstock (`#FBF8F2`), deep iron-gall ink (`#1C1A17`) with muted secondary tones (`#5B564D`), grounded by a single archival oxblood accent (`#7E2F23`) and muted, earthy semantic inks (moss, slate, ochre, brick, deep teal, dusty plum).
4. **Signature Elements**: Tactile catalog-card entries with subtle ink borders and mono call numbers; thin spine-stripe status indicators on cards; authentic stamped library due-date slip request trackers; two-way browsing with interactive bookshelf spines alongside card lists; and quiet editorial asymmetric grids separated by 1px warm rules rather than drop shadows.
5. **Night Reading Room**: A rich, dark parchment palette (`#14120F` / `#1D1A16` / `#EDE6D8`) that provides soothing low-light study comfort without harsh pure-black OLED strain.

---

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite 5, React Router v6
- **Styling**: Tailwind CSS with custom design tokens, Radix UI accessible headless primitives
- **Database & Auth**: Supabase (Postgres, Row Level Security, Realtime, Storage)
- **Data Caching**: TanStack React Query v5
- **Animations**: Motion (Framer Motion) for purposeful micro-interactions
- **Icons**: Lucide Icons at consistent 1.5–1.75 stroke width

---

## Quick Start & Setup

### 1. Prerequisites
- Node.js 18+ (Node.js 20 LTS recommended)
- npm 9+

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Configure your Supabase credentials:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here

VITE_COLLEGE_NAME="St. Jude College of Engineering & Technology"
VITE_LIBRARY_NAME="Central Library"
VITE_LIBRARY_HOURS="Monday – Saturday: 08:30 – 19:30 | Reading Hall: 24/7"
VITE_LIBRARY_LOCATION="Block B, Second Floor, West Wing"
VITE_LIBRARY_EMAIL="library@college.edu"
VITE_LIBRARY_PHONE="+91 (080) 2839-4400"
```

> **Note**: The application includes a self-contained in-browser simulation store pre-seeded with 40 realistic textbooks, 15 course notes/PYQs, requests, alerts, and demo users. It runs out of the box with zero external configuration!

### 4. Run Development Server
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.

### 5. Production Build
```bash
npm run build
npm run preview
```

---

## Database Migrations & Initial Setup

The database schema is organized under `supabase/`:
- `supabase/migrations/20240101000000_init_library_schema.sql`: Full DDL, custom ENUMs, 7 tables, atomic SECURITY DEFINER RPC functions, triggers, and Row Level Security (RLS) policies.
- `supabase/seed.sql`: 40 realistic college textbooks, 15 course notes/PYQs, sample profiles, and circulation slips.

### How to apply migrations to Supabase:
```bash
# Using Supabase CLI
supabase db reset
# Or paste the SQL files directly into the Supabase SQL Editor in your dashboard
```

---

## How to Create the First Admin Account

1. Register a user in Supabase Auth via the website registration page (`/auth/register`) or the Supabase Auth dashboard.
2. Run this SQL query in your Supabase SQL Editor to elevate the user's role to `'admin'`:
```sql
update public.profiles
set role = 'admin'
where email = 'your-admin-email@college.edu';
```
3. To verify:
```sql
select id, full_name, email, role from public.profiles where role = 'admin';
```
> **Built-in Demo Accounts**:
> - **Librarian (Admin)**: `admin.library@college.edu` (Prof. Eleanor Vance)
> - **Student (Borrower)**: `aarav.sharma@college.edu` (Aarav Sharma)
> You can switch between them with one click using the persona switcher in the header!

---

## Deployment Guide

### Deploying to Vercel
1. Push your repository to GitHub.
2. In Vercel, click **New Project** and import the repository.
3. In **Build and Output Settings**:
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. In **Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - College metadata variables from `.env.example`
5. Click **Deploy**.

### Deploying to Netlify
1. Connect repository in Netlify.
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Add environment variables under Site Configuration > Environment variables.
5. Create a `_redirects` file in `public/` containing: `/*  /index.html  200` to handle SPA routing.

---

## Design Rationale

### Palette & Tactile Surfaces
Academic spaces have an unmistakable tactile presence: physical card catalogs, heavy cloth bindings, cream ledger pages, and iron-gall ink stamps. To evoke this authentic dignity, we discarded generic SaaS blues, purple gradient blobs, and glossy glassmorphism. Surfaces use natural paper tones (`#F4EFE6`), elevated cards simulate heavy archival cardstock (`#FBF8F2`), and borders rely on warm ink rules (`#D6CEBE`) rather than floating drop shadows.

### Typography
- **Headings (Fraunces)**: A high-contrast optical serif with soft bracketed serifs that radiates editorial authority and intellectual warmth.
- **Body UI (Instrument Sans)**: An unpretentious, highly legible grotesque typeface with comfortable measure and rhythm.
- **Metadata (JetBrains Mono)**: Small, tracked monospace type used for call numbers, shelf aisle tags, ISBNs, and timestamps, evoking typewritten accession slips.

### Signature Motifs
1. **Index-Card Catalogue**: Thin ink lines, call numbers at the top, and rubber-stamp availability badges slightly tilted (-2deg).
2. **Spine-Stripe Status**: A 4px vertical colored stripe running down the card's edge, paired with plain-language status labels so color is never relied upon alone (WCAG AA).
3. **Due-Slip Tracker**: The student loan timeline is styled exactly like a physical library due-date slip with perforated edges and stamped dates.
4. **Shelf View**: An interactive bookshelf view displaying books as individual spines with varied heights, gold embossing, and call tags.

---

## Future Ideas & Roadmap

1. **Email & WhatsApp Notifications**: Integrate Twilio or Resend to deliver pickup reminders and availability notices to mobile numbers.
2. **QR / Barcode Fast Pickup**: Generate a unique QR code on the student's due-slip for instant scanning and verification at Counter 2.
3. **Due Dates & Overdue Circulation Reminders**: Automated term-end reminders for textbook returns.
4. **Inter-Departmental Loan Pool**: Enable students from affiliated campus colleges to request inter-library loans.
