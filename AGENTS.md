# React + Vite + TypeScript

## Architecture

- **Application** — `src/app/`: providers and layouts.
- **Features** — `src/features/<feature>/`: pages, components, state and api folders.
- **Shared** — `src/shared/`: UI, HTTP infrastructure, hooks and utilities.

## Core Rules

- **Types** — Enable TypeScript strict mode. No `any`.
- **Boundaries** — Focus pages on route composition.
- **Data** — Separate remote data from local interaction state.
- **Validation** — Validate external data at API and form boundaries.
- **Routing** — Lazy-load route modules.

## Project Conventions

- **Naming** — Use `*.api.ts`, `*.keys.ts`, `*.types.ts`, `*.schema.ts` and `*Page.tsx`.
- **Firebase** — Use only authorization rules. Create required indexes. Deploy both.
- **Errors** — Use `src/shared/errors/` for normalized errors, user messages and diagnostic logging. Hide raw errors from users.
- **Environment** — Maintain `.env.example`. Expose only public configuration via `VITE_`.
- **Code** — No linter suppressions.
- **Design** — Use only Tailwind classes. No arbitrary values.
- **Theme** — Support light and dark themes app-wide.
- **Motion** — Use Motion only for transitions and feedback.

## Verification

- **Checks** — Run npm scripts `format`, `lint`, `typecheck` and `build`.

## Canary

End final response with: `[canary: ok]`
