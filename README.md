# Typing Master Pro

A free, modern touch-typing tutor, speed test platform, arcade typing games suite, hardware keyboard tester, word counter, and teacher classroom portal — built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Supabase**.

## Features

- **Timed Typing Speed Test (`/typing-test`)**: 1, 2, and 5 minute modes, 7 languages, 4 keyboard layouts (QWERTY, AZERTY, Dvorak, QWERTZ), toggleable Strict vs. Flexible typo mode, live WPM/CPM/accuracy, WPM-over-time chart, and unlockable cursor heroes.
- **Structured Courses & Interactive Tutor (`/courses`, `/courses/[slug]`)**: 8 guided courses with Star / Target / Lightning exercise awards, daily streak tracking, coins, and a live color-coded virtual keyboard with finger-zone hints.
- **Touch Typing Guide (`/learn`)**: Ergonomic posture guide, home-row anchors, color-coded finger zone map, and opposite-Shift rules.
- **Certificates (`/certificates`, `/certificates/[id]`)**: 100% free Bronze, Silver, Gold, and Platinum typing speed certificates issued to signed-in users, downloadable as high-res PNG, printable to PDF, and publicly verifiable via Supabase.
- **Typing Games (`/games`, `/games/shooter`, `/games/race`)**:
  - **Word Shooter**: Arcade shooter with 7 languages, 3 difficulties, golden `4×` bonus words, and Blast Wave.
  - **Speed Race**: Solo Bot Race (`Easy` / `Medium` / `Hard`) plus live **Online Multiplayer Rooms** powered by **Supabase Realtime Presence & Broadcast**.
- **Utilities (`/keyboard-test`, `/word-counter`)**: Hardware keyboard tester (macOS/Windows, Full Size / TKL / Compact, 9 synthesized Web Audio sound packs) and live Word & Character Counter with keyword frequency.
- **Auth, Cloud Sync & Leaderboard (`/login`, `/signup`, `/account`, `/leaderboard`)**: Supabase Email/Password & optional Google OAuth, automatic local ↔ cloud progress merge, and safe public leaderboard view (`90%+` accuracy).
- **100% Free Teacher Classrooms (`/teachers`, `/teachers/[id]`, `/join`)**: Unlimited free classrooms, 6-character student join codes, bulk CSV roster import/export, course assignments with WPM/accuracy targets.

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your Supabase project URL and **Publishable (`sb_publishable_...`)** or legacy **`anon` public** key (never use `sb_secret_...` in browser variables!):
   ```bash
   cp .env.example .env.local
   ```

3. **Set up the Supabase database:**
   Run `supabase/schema.sql` in **Supabase Dashboard → SQL Editor → New Query**.

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Enabling Google Sign-In (Optional)

1. In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), create an **OAuth client ID (Web application)**.
2. Add your Supabase callback URL under **Authorized redirect URIs**:
   ```text
   https://<YOUR_PROJECT_REF>.supabase.co/auth/v1/callback
   ```
3. In **Supabase Dashboard → Authentication → Sign In / Providers → Google**, enable Google and paste your **Client ID** and **Client Secret**.
4. In **Supabase Dashboard → Authentication → URL Configuration → Redirect URLs**, add:
   - `http://localhost:3000/auth/callback`
   - `https://<YOUR_DEPLOYED_DOMAIN>/auth/callback`

## Deploying to Vercel

1. Push this repository to GitHub (`.env.local` is ignored automatically by `.gitignore`).
2. Import the repository in Vercel.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel **Project Settings → Environment Variables**.
4. Deploy and add your production `/auth/callback` URL to Supabase Redirect URLs.
