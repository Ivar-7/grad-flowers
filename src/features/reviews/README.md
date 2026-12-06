# Reviews

Customer reviews with admin moderation.

- `types/review.schema.ts`: Zod schemas for a stored review and for the form,
  plus `reviewDocId` (one review per customer per target).
- `api/reviews.api.ts`: live subscriptions (published, mine, all), `submitReview`
  (creates or edits; always returns to "pending") and admin moderation writes.
- `state/reviewStats.ts`: rating summary, filtering, sorting and the home page
  showcase pick. Pure functions.
- `components/`: `StarRating`/`StarInput`, `ReviewCard`, `ReviewSummary`,
  `ReviewForm`, `ProductReviews` (bouquet detail page) and `ReviewsSection`
  (home page).
- `pages/ReviewsPage.tsx`: `/reviews` with rating, bouquet and sort filters.

Rules: anyone can read `approved` reviews; a signed-in customer can create or
edit only their own review (always `pending`); only an admin can approve,
reject, reply, feature or delete. The public list needs the
`status + createdAt` index in `firestore.indexes.json`.
