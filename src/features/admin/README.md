# Admin

`/admin`: the place where an admin edits everything a customer sees. Only a
signed-in user whose `users/{uid}.role` is `admin` can open it, and the same
check is enforced by `firestore.rules` and `storage.rules`, so hiding the page
is never the only protection.

- `pages/AdminPage.tsx`: tabs (kept in `?tab=`): Overview, Site text & photos,
  Bouquets, Designs, Flower guide, Builder wraps & extras, Reviews, Prices & fees.
- `state/contentFields.ts`: the declarative description of every editable
  section (`SECTION_META`, `SECTION_ORDER`, `PRODUCT_LABELS`). To make a new
  piece of copy editable, add its schema in `features/content`, its default,
  and a field list here. No editor code is needed.
- `components/fields/FieldForm.tsx`: renders any field list (text, textarea,
  number, switch, select, image, string list, repeating group).
  `ImageField.tsx` resizes uploads in the browser to WebP before they go to
  Storage (`site/{folder}/…`).
- `components/ContentEditor.tsx` and `SiteContentTab.tsx`: edit, validate and
  save one `siteContent/{section}` document, or reset it to the bundled default.
- `components/CollectionManager.tsx`: the list + form used by the Designs,
  Flower guide and Builder options tabs, with "Load starter items".
- `components/managers/`: the four collection managers; `ProductsManager`
  edits the seven official bouquets (copy, photos and prices).
- `components/ReviewsModeration.tsx`: approve, reject, reply, feature, delete.
- `api/admin.api.ts`: image upload.

Everything is validated with Zod before it is written, and the same schemas
parse what the storefront reads, so a bad edit cannot break the site: invalid
documents fall back to the bundled defaults.

## Creating an admin

Run from `functions/` with the service-account key in place (see its README):

```
npm run admin:seed-admin -- --project <project-id>
```
