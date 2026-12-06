<div align="center">
  <img src="public/Logo/LogoWithText.png" alt="Wishire" width="220" />
  <h1>Wishire</h1>
  <p>
    <strong>Create personalized, interactive digital gift websites — wrapped in chapters, challenges, and bonus rewards.</strong>
  </p>
  <p>
    <a href="https://the-wishire.vercel.app"><strong>Live Demo »</strong></a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
    <img src="https://img.shields.io/badge/Prisma-6-2D3748?style=flat-square&logo=prisma" alt="Prisma 6" />
    <img src="https://img.shields.io/badge/Supabase-Auth%20%26%20Storage-3FCF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
    <img src="https://img.shields.io/badge/Vercel-Deployed-000000?style=flat-square&logo=vercel" alt="Vercel" />
  </p>
</div>

---

## Overview

**Wishire** is a full-stack web platform for crafting interactive digital gift websites for birthdays, anniversaries, Valentine's Day, Girlfriend/Boyfriend Day, Thadingyut, and Thingyan.

Instead of sending a plain text message, creators build a multi-chapter surprise in a guided **9-step builder** (with anonymous guest start and Google OAuth account claiming) and share a private `/w/[slug]` link or QR code. Recipients unwrap a personalized journey featuring animated letters, flip-page photo albums, memory videos, YouTube songs, interactive timelines, birthdate fun facts, gift unlock challenges, and server-authoritative bonus mini-games.

---

## Screenshots

### Opening, Cake & Gift Box Experience
<table>
  <tr>
    <td align="center" width="33%">
      <img src="public/ExampleScreenShots/Greeting-Message(Above-the-cake).jpg" alt="Cake Celebration Screen" width="220" />
      <br />
      <sub><b>Celebration Cake & Candles</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="public/ExampleScreenShots/Gift-Box-intro(Before-opening).jpg" alt="Gift Box Intro Screen" width="220" />
      <br />
      <sub><b>Interactive Gift Box Reveal</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="public/ExampleScreenShots/Fun%20Facts.jpg" alt="Birthdate Fun Facts" width="220" />
      <br />
      <sub><b>Birthdate Fun Facts & Milestones</b></sub>
    </td>
  </tr>
</table>

### Story, Memories & Song Chapters
<table>
  <tr>
    <td align="center" width="25%">
      <img src="public/ExampleScreenShots/WishLetter-1.jpg" alt="Sealed Love Letter" width="180" />
      <br />
      <sub><b>Envelope Seal</b></sub>
    </td>
    <td align="center" width="25%">
      <img src="public/ExampleScreenShots/WishLetter-2.jpg" alt="Opened Letter" width="180" />
      <br />
      <sub><b>Animated Letter</b></sub>
    </td>
    <td align="center" width="25%">
      <img src="public/ExampleScreenShots/photo-gallery-1.jpg" alt="Photo Album Chapter" width="180" />
      <br />
      <sub><b>Flip-Page Photo Album</b></sub>
    </td>
    <td align="center" width="25%">
      <img src="public/ExampleScreenShots/Memory-Timeline.jpg" alt="Memory Timeline" width="180" />
      <br />
      <sub><b>Memory Timeline</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="25%">
      <img src="public/ExampleScreenShots/Poem.jpg" alt="Poem Chapter" width="180" />
      <br />
      <sub><b>Dedicated Poem</b></sub>
    </td>
    <td align="center" width="25%">
      <img src="public/ExampleScreenShots/Song.jpg" alt="Song Chapter" width="180" />
      <br />
      <sub><b>Turntable & YouTube Song</b></sub>
    </td>
    <td align="center" width="25%">
      <img src="public/ExampleScreenShots/Gift-Pic.jpg" alt="Main Gift Reveal" width="180" />
      <br />
      <sub><b>Main Gift Reveal</b></sub>
    </td>
    <td align="center" width="25%">
      <img src="public/ExampleScreenShots/Gift-Message.jpg" alt="Gift Message" width="180" />
      <br />
      <sub><b>Gift Note & Bonus Prompt</b></sub>
    </td>
  </tr>
</table>

### Playful Unlock Challenges
<table>
  <tr>
    <td align="center" width="33%">
      <img src="public/ExampleScreenShots/Gift-Challenge-PIN.jpg" alt="PIN Passcode Challenge" width="220" />
      <br />
      <sub><b>PIN Passcode with Hint</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="public/ExampleScreenShots/Gift-Challenge-MultipleChoices.jpg" alt="Quiz Challenge" width="220" />
      <br />
      <sub><b>Multiple-Choice Trivia Gate</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="public/ExampleScreenShots/Gift-Challenge-Game-2.jpg" alt="Heart Catch Mini-Game" width="220" />
      <br />
      <sub><b>Heart-Catch Mini-Game</b></sub>
    </td>
  </tr>
</table>

---

## Key Features

### Creator Studio (`/dashboard`)
- **Zero-Friction Start:** Creators can begin building immediately via anonymous Supabase authentication and later link/claim their drafts with Google OAuth or email/password.
- **9-Step Guided Editor:** `Basics` → `Wish` (Letter & Poem) → `Photos` (Album & Video) → `Song` (YouTube) → `Timeline` → `Gift` → `Experience` → `Messages` → `Publish`.
- **14 Occasion Themes Across 7 Occasions:** Birthday, Anniversary, Valentine's Day, Girlfriend Day, Boyfriend Day, Thadingyut, and Thingyan — with full theme color customization (`primary`, `secondary`, `accent`, `background`, `foreground`).
- **Built-in Field Help Previews:** Interactive `?` help dialogs with live recipient screenshot carousels and zoomable previews.
- **Debounced Autosave + Live Preview:** Draft changes flush cleanly on save, navigation, and tab close, with owner-only `?preview=1` access before publishing.
- **Custom QR Designs & Share Links:** Generates downloadable SVG/PNG QR codes in multiple card styles once published.

### Recipient Experience (`/w/[slug]`)
- **3 Navigation Flow Modes:**
  - **Click-Through** — step-by-step guided chapters with progress dots.
  - **Scroll** — continuous vertical story sections with scroll progress tracking.
  - **Interactive Hub** — tap-to-open material grid keeping visited chapters stateful.
- **6 Rich Content Chapters:** Personalized Letter, Flip-Page Photo Album + Video memory scroll cues, Poem, YouTube Song Turntable (with pre-play loading curtain & fallback iframe), Memory Timeline, and Gift Chapter.
- **Gated Gift Reveal + Bonus Mini-Games:**
  - Support for up to **3 main gift photos** in an interactive carousel, or **"No main gift"** mode to jump directly to bonus rewards.
  - Server-verified unlock gates (**Tap**, **PIN**, **Multiple Choice**, **Heart Catch**).
  - **Spin the Wheel** & **Mystery Gift Boxes** backed by PostgreSQL `RewardProof` rows, weighted crypto RNG, persistent attempt tracking, and **HMAC-SHA256 signed prize tickets** verifiable at `/w/[slug]/verify/[token]`.
- **Bilingual UI:** Defaults to **Myanmar (`my`)** with instant **English (`en`)** switching persisted in `localStorage`.

### Real-Time Two-Way Sync
- Creator edits, media uploads/deletes, publish toggles, and bonus-chance updates propagate to open recipient tabs via Next.js cache revalidation (`revalidatePath`), non-blocking Supabase Realtime broadcasts (`after()`), same-browser `BroadcastChannel`, and a lightweight `/api/w/[slug]/sync` version check.
- Conversely, recipient bonus-game spins and mystery box openings reflect live in the creator editor (`spinUsed`, `giftBoxUsed`), allowing creators to monitor used chances, grant extra chances, or reset attempts cleanly.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js 16 (App Router, Server Components, Route Handlers) |
| **Language** | TypeScript 5 (strict mode) |
| **UI & Styling** | Tailwind CSS 4, Base UI (`@base-ui/react`), Lucide Icons, Motion (`motion/react`) |
| **Validation** | Zod 4 |
| **Database & ORM** | PostgreSQL via Prisma 6 (`User`, `Wish`, `WishMedia`, `RewardProof`, `Subscription`, `Template`) |
| **Auth & Storage** | Supabase Auth (`@supabase/ssr`) & Supabase Storage (`wish-media` bucket) + Supabase Realtime |
| **Testing & Quality** | Vitest 4 + Testing Library (`jsdom`), ESLint 9, Prettier |
| **Deployment** | Vercel |

---

## Project Structure

```text
├── prisma/
│   ├── schema.prisma          # Database models & indexes
│   ├── seed.ts                # Development seed script
│   └── seed-config.ts         # Shared seed fixtures
├── public/
│   ├── ExampleScreenShots/    # Field help & documentation screenshots
│   ├── GIFss/ & gifs/         # Music player & character GIF overlays
│   ├── Logo/                  # Brand marks & wordmarks
│   ├── music/                 # Built-in celebration background tracks
│   ├── templates/             # Template SVG thumbnails
│   └── og-image.png           # Social OpenGraph preview card
└── src/
    ├── app/
    │   ├── (auth)/            # Login, signup, OAuth callback
    │   ├── (dashboard)/       # Dashboard list & 9-step wish editor
    │   ├── api/
    │   │   ├── wishes/        # Owner CRUD, media, publish, rewards reset
    │   │   └── w/[slug]/      # Public challenge, spin, gift-box, rewards, sync
    │   ├── privacy/ & terms/  # Legal pages
    │   └── w/[slug]/          # Recipient wish experience & ticket verification
    ├── components/
    │   ├── auth/              # Auth forms & claim banner
    │   ├── dashboard/         # Dashboard cards & controls
    │   ├── landing/           # Bilingual landing page & LanguageProvider
    │   ├── ui/                # Reusable Base UI / shadcn primitives
    │   └── wish/              # Orchestrator, flow modes, chapters, challenges
    ├── config/                # Copy dictionary, occasions, character GIFs
    ├── lib/                   # Prisma client, auth, validators, rewards, sync helpers
    ├── templates/             # 14 built-in occasion templates & registry
    └── types/                 # Experience & Wish domain types
```

---

## Getting Started

### 1. Prerequisites
- **Node.js 20+** and **npm**
- A **Supabase** project (Auth, Postgres database, and public Storage bucket named `wish-media`)

### 2. Installation

```bash
git clone https://github.com/shinnThantKyaw/TheWishire.git
cd TheWishire
npm install
```

### 3. Environment Variables

Create `.env.local` based on [`.env.example`](.env.example):

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Pooled connection URL (used by Prisma runtime)
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.your-project.supabase.co:5432/postgres

# Direct connection URL (used by Prisma migrations / seed scripts)
DIRECT_URL=postgresql://postgres:[YOUR-PASSWORD]@db.your-project.supabase.co:5432/postgres
```

Optional environment variables used by the app:
- `NEXT_PUBLIC_SITE_URL` — canonical public origin for metadata/OG URLs (defaults to Vercel URL or `https://the-wishire.vercel.app`).
- `REWARD_HMAC_SECRET` (or fallback signing secret configured in [`src/lib/rewards.ts`](src/lib/rewards.ts)) — used to sign prize verification proofs.

### 4. Database Setup

```bash
npx prisma generate
npx prisma db push
# Optional: seed sample wishes for local development
npx tsx prisma/seed.ts
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Scripts & Verification

```bash
npm run dev        # Start Next.js development server
npm run build      # Build production bundle
npm run start      # Start production server
npm run lint       # Run ESLint
npx tsc --noEmit   # Run TypeScript type checks
npx vitest run     # Run unit & route test suite
```
