# Azuri Flowers

Graduation bouquets for Kenyan ceremonies: browse designs, order in about a minute, pay with M-Pesa (PayHero), attach a QR voice or video message, and manage orders, agents and stock from a staff dashboard.

React 19, Vite, TypeScript, Tailwind CSS v4, Firebase (Auth, Firestore, Storage, Cloud Functions).

## Getting started

1. Copy `.env.example` to `.env` and fill in the public Firebase config.
2. `npm install`
3. `npm run dev`

## Scripts

| Script              | Purpose                              |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Start the Vite dev server            |
| `npm run build`     | Typecheck, then build for production |
| `npm run typecheck` | Typecheck only                       |
| `npm run lint`      | ESLint                               |
| `npm run format`    | Prettier                             |

## Layout

- `src/app/`: providers, layouts and routes.
- `src/features/<feature>/`: pages, components, state, api and types per feature (each has its own README).
- `src/shared/`: UI primitives, Firebase setup, error handling, hooks and utilities.
- `functions/`: Cloud Functions (see its README). Pricing, the product catalog and a few business rules live in `functions/src/app/` and are imported by the web app too, so both sides agree.

Project conventions are in `AGENTS.md`.
