# Content

The editable copy, images and settings of the storefront.

- `types/content.schema.ts`: one Zod schema per section (`brand`, `hero`,
  `menu`, `howItWorks`, `calendar`, `ribbons`, `faq`, `jokes`, `builderPromo`,
  `cta`, `catalogPage`, `footer`, `navigation`, `guide`, `reviews`, `builder`,
  `pricing`) in
  `SECTION_SCHEMAS`, plus the stricter `EDIT_SCHEMAS` the admin form saves with.
- `types/content.defaults.ts`: the bundled default for every section. It is what
  a visitor sees until an admin edits that section, and the fallback if a stored
  document is missing or invalid.
- `api/content.api.ts`: live subscription to the `siteContent` collection and the
  admin write (`saveSiteSection`) / reset.
- `state/ContentProvider.tsx` + `useSiteContent.ts`: one subscription for the
  whole site. `useSiteContent('hero')` returns validated, typed data.

Pricing is the one section that also affects money: the server reads
`siteContent/pricing` when it prices an order, so changing a price in the admin
changes what M-Pesa charges. Fixed build-time settings stay in
`shared/config/site.config.ts`.
