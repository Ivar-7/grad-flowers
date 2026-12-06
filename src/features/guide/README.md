# Guide ("Know Your Flowers")

Educational pages about the flowers we use, shared with the bouquet builder.

- `types/guide.schema.ts`: Zod schema for a flower (`flowerTypes/{id}`): copy,
  colours, occasions, care tips, scent, price per stem and stock.
- `api/guide.api.ts`: live subscriptions and admin writes. Customers only read
  active flowers; writes are admin-only (Firestore rules).
- `state/guideFilters.ts`: pure search, filter and sort logic. The filters live
  in the URL (`useGuideFilters`) so any search can be shared.
- `components/`: `FlowerTypeCard`, `GuideFilterBar`, `GuideTeaser` (home page).
- `pages/`: `GuidePage` (`/guide`) and `GuideDetailPage` (`/guide/:id`).

The price per stem and `inStock` flag are the same values the builder and the
server use to price a custom bouquet, so editing a flower here changes its
price everywhere.
