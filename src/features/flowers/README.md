# Flowers Feature

## Overview

The Flowers feature manages seven graduation bouquet categories, design galleries, Candy upgrades, and QR message cards.

## Official Price List

The client and payment functions use the price ranges in `firebase_functions/src/app/catalog.ts`. Each design has a price within its category's range. Staff can upload a photo, edit a design, and change its publication status under the Bouquet Catalog tab. Published Mini, Classic, and Premium designs can also be ordered with the corresponding Candy upgrade.

## Architecture

- `types/`:
  - `flower.types.ts`: Domain models (`Flower`, `FlowerCategory`, `FlowerSortOption`).
  - `flower.schema.ts`: Zod schema validating external data boundaries.
- `api/`:
  - `flowers.api.ts`: Firestore integration with schema verification, admin-only product/photo management, and the official category fallback.
  - `designs.api.ts`: Firestore subscriptions and saves for bouquet designs.
- `state/`:
  - `useFlowers.ts`: Separates remote Firestore data from client-side search/filter/sort interactions.
- `components/`:
  - `FlowerCard.tsx`: Product card with a price range, Candy upgrade toggle, and 60-second order trigger.
  - `FlowerFilter.tsx`: Search input, category pills, and sort selector.
  - `FlowerGrid.tsx`: State orchestrator for loading, error, empty, and success views.
- `pages/`:
  - `FlowersPage.tsx`: Catalog route page with official price list banner.
  - `FlowerDetailPage.tsx`: Bouquet category and design-first order form.
