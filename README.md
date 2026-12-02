# MHTCET Unlocked (website + secure backend)

MHTCET Unlocked look and content (percentile predictor, free/paid material, guidance, WhatsApp links)
running on the hardened course-platform backend (accounts, secure sessions, purchases, rate limits).

## Run locally (Windows)
```
npm install
npm start
```
Open http://localhost:3000. Local mode uses **simulated payments** (a "[DEV MODE]" confirm box).

## Things you must set before going live
1. **Prices and content:** edit the `COURSES` list at the top of `server/server.js`.
   Prices there are placeholders. `lessonContent` is the text buyers see after paying.
2. Copy `.env.example` to `.env`, set `NODE_ENV=production`, `PUBLIC_HOST`, `TRUST_PROXY`, and your
   `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET`. Start with `npm run start:env`.
3. Serve behind HTTPS. Test one Razorpay test-mode payment before using live keys.
4. Back up `server/database.sqlite` (created on first start, git-ignored).

## Put a demo online (free, no real payments)
See the deploy steps: push this folder to GitHub, create a free Render web service from it, and set
`NODE_ENV=production`, `DEMO_MODE=true`, `HOST=0.0.0.0`, `TRUST_PROXY=1` (the included `render.yaml` does this).
The site shows a "payments are simulated" bar. Free instances sleep after 15 minutes and lose their database
when they restart, so accounts reset.

## Posting exam updates
Open `server/server.js`, find `const UPDATES = [];` and add items (newest first), then restart the server.
While the list is empty, visitors see "No recent updates".

## Free study content
Formulas and practice questions live in `public/content.js`. Edit them there.

## Not covered yet
Email verification / password reset, a Razorpay webhook, and a real file-delivery system for paid material.
