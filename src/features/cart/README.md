# Cart Feature

## Overview

The Cart feature provides shopping basket management, quantity limits, a delivery-aware summary, and slide-over drawer orchestration. Items are keyed by design, ribbon, card message and QR message, so identical lines merge. A custom bouquet built in `/build` is a cart item with `flowerId: 'custom'` and a `custom` spec (stem ids and counts, wrap, extras); no price is trusted from it.

## Architecture

- `types/`:
  - `cart.types.ts`: `CartItem`, `CustomBouquetSpec`, `CartSummary`, `QuickOrderOptions`, `MAX_ITEM_QUANTITY`.
  - `cart.schema.ts`: Zod schema for validating persisted cart items.
- `state/`:
  - `cart.context.ts`: Fast Refresh compliant context.
  - `CartProvider.tsx`: Local storage persistence and totals.
  - `useCart.ts`: Hook for cart operations.
  - `designCartItem.ts`: Builds cart items from bouquet designs and suggests smaller bouquets.
- `components/`:
  - `CartItemRow.tsx`: Item presentation with quantity controls.
  - `CartDrawer.tsx`: Global slide-over drawer accessible from any page.
- `pages/`:
  - `CartPage.tsx`: Full cart page route composition.
