# Azuri Flowers

Graduation bouquets for Kenyan ceremonies: browse and search designs, build your own bouquet stem by stem, learn about the flowers, read reviews, order in about a minute, pay with M-Pesa (PayHero), attach a QR voice or video message, and manage orders, agents and stock from a staff dashboard. An admin area edits every image, name, description and price on the site.

React 19, Vite, TypeScript, Tailwind CSS v4, Firebase (Auth, Firestore, Storage, Cloud Functions).

## Getting started

1. Copy `.env.example` to `.env` and fill in the public Firebase config.
2. `npm install`
3. `npm run dev`

## Admin and seeding

Everything a customer sees can be edited at `/admin` by a user whose
`users/{uid}.role` is `admin`. To create that user and the starter catalogue:

1. Download a service-account key from the Firebase console and save it as `functions/admin/service-account.json` (git-ignored; never commit it).
2. From `functions/`: `npm run admin:seed-admin -- --project <project-id>` prints the admin credentials once; `npm run admin:seed-catalog -- --project <project-id>` loads the starter flowers, builder options and designs.
3. Deploy the rules and indexes: `firebase deploy --only firestore,storage`.

See `functions/README.md` for the options.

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
- `functions/`: Cloud Functions and the admin seed scripts in `functions/admin/` (see its README). Pricing, the product catalog and a few business rules live in `functions/src/app/` and are imported by the web app too, so both sides agree.

Project conventions are in `AGENTS.md`.
