# Flowers Feature

## Overview

The catalogue: the seven official bouquets, the designs that can be ordered as
each of them, Candy upgrades, and the search and filters on `/flowers`.

## Pricing

The seven bouquets and their price bands live in `functions/src/app/catalog.ts`
and are shared with the payment functions. An admin can change the bands and the
copy and photo of each bouquet (`siteContent/pricing`, `flowers/{id}`); the
server re-prices every order from that data. A design's price must be inside its
bouquet's band to be listed. Published Mini, Classic and Premium designs can
also be ordered with the matching Candy upgrade.

## Architecture

- `types/`: `flower.types.ts` (`Flower`, `FlowerCategory`), `flower.schema.ts`
  (admin overrides), `design.types.ts` and `design.schema.ts`.
- `api/`:
  - `flower-catalog.ts`: builds the seven products from the defaults, the admin
    overrides and the live price bands (`buildProducts`).
  - `flowers.api.ts`: reads and saves the admin overrides for each bouquet.
  - `designs.api.ts`: subscriptions and saves for designs.
- `state/`:
  - `CatalogProvider.tsx` / `useCatalog.ts`: the live catalogue shared by the
    whole app (`products`, `designs`, loading and error state).
  - `catalogFilters.ts`: pure search, filter and sort logic (text, tier, price
    range, ceremony, availability, sort). `useCatalogFilters.ts` keeps the
    filters in the URL so any search can be shared or bookmarked.
- `components/`: `FlowerFilter` (search and filters), `FlowerGrid`,
  `FlowerCard`, `DesignCard`, `DesignGallery`, `BouquetOrderForm`.
- `pages/`: `FlowersPage` (`/flowers`) and `FlowerDetailPage` (`/flowers/:id`,
  with its reviews).
