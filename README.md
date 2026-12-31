# My Cover NZ

Free New Zealand insurance calculators, built with React, TypeScript, Vite and Supabase.

- `src/lib/estimate.ts`: price tables, their sources, and our assumptions (marked "assumption")
- `src/lib/content.ts`: questions, plain-language copy and sources
- `src/lib/score.ts`: insurer scores and best-deal ranking
- `src/lib/insurers.json`: insurer ratings, checked 31 December 2026. The live site reads the `insurers` row in the Supabase `catalogue` table first.
- `src/ui/kit.tsx`: component library, shown at `#/components`
- `tools/animations.py`: draws the Lottie animations in `src/lib/anims.json`
- `supabase/migrations`: database setup

## Run it

    npm install
    npm run dev
    npm test

`.env.production` holds the Supabase address and publishable key. Both are safe to publish: row level security blocks everything except reading ratings and saving, opening or deleting a plan by its private ID. Plans are encrypted in the browser, and the key is only in the person's link.

## Deploy

Every push to `main` tests, builds and publishes to GitHub Pages. Turn it on once in Settings > Pages > Source > GitHub Actions.

## Before promoting it

Estimates are general information, not quotes or financial advice. Get legal advice on New Zealand's financial advice rules, and permission to reuse third-party ratings and prices.

## Third-party

lottie-web (MIT), Material Symbols (Apache 2.0), Public Sans (OFL).

## Brand

`tools/brand.py` draws the kākā mascot, logo and animated banner from one set of shapes. Ready-to-use files are in `public/brand`. The artwork is original to this project. The idea: the kākā spreads its wing to cover the people and things you care about.
