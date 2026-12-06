# Builder

Lets a buyer build a bouquet stem by stem.

- `types/builder.schema.ts`: Zod schema for wraps and extras
  (`bouquetOptions/{id}`, admin-editable).
- `api/builder.api.ts`: live subscriptions and admin writes.
- `state/builderPricing.ts`: pure pricing and validation. The unit price is
  `arrangement fee + stems × price per stem + wrap + extras`, exactly what
  `functions/src/app/pricing.ts` charges. The client sends only ids and counts;
  the server prices the order again from `flowerTypes`, `bouquetOptions` and
  `siteContent/pricing`.
- `components/`: `StemPicker`, `OptionPicker`, `BouquetPreview` (animated bloom
  layout), `PriceSummary`.
- `pages/BuilderPage.tsx`: `/build`. `?add=<flowerId>` starts with that flower.

A custom bouquet reaches the basket as a cart item with `flowerId: 'custom'`
and a `custom` spec; `priceCustomSpec` re-prices it from the live catalogue so
checkout can warn about stale prices before payment.
