# Cart Feature

## Overview

The Cart feature provides shopping basket management, quantity limits, a delivery-aware summary, and slide-over drawer orchestration. Items are keyed by design, ribbon, card message and QR message, so identical lines merge.

## Architecture

- `types/`:
  - `cart.types.ts`: `CartItem`, `CartSummary`, `QuickOrderOptions`, `MAX_ITEM_QUANTITY`.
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
