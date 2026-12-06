# Home Feature

## Overview

The storefront landing page for Azuri Flowers. Its one job is to get a
visitor from "what is this?" to the 60-second M-Pesa order modal.

Section order: hero → menu → how it works → graduation calendar → "Know your
flowers" teaser → ribbon picker (when enabled) → customer reviews → joke of the
day → FAQ → "build your own" promo → closing call to action.

## Data

- `pages/HomePage.tsx` reads the live bouquet catalogue (`useCatalog`) and the
  upcoming ceremonies (`useUpcomingGraduations`) once and passes them down.
- All copy, photos and the pickup stations come from the admin-editable
  `siteContent` documents (`features/content`) via `useSiteContent`; the bundled
  defaults are used until an admin changes them. Do not hard-code copy,
  prices, product names or station details in a section.
- Prices come from the catalogue, never from section copy.

## Components

- `HeroSection.tsx`: headline, primary order button, hero photo.
- `GraduationTicket.tsx`: live countdown to the next ceremony we serve.
- `MenuSection.tsx`: product cards with loading, empty and error states.
- `HowItWorksSection.tsx`: the three ordering steps, QR card and candy upgrade.
- `GraduationCalendar.tsx`: upcoming ceremonies, soonest first, with pre-order.
- `RibbonSection.tsx`: ribbon colour picker controlled by
  `SITE_CONFIG.ribbonSelectionEnabled`.
- `JokeSection.tsx`: tap-through campus joke card.
- `FaqSection.tsx`: accordion of ordering questions.
- `BuilderPromoSection.tsx`: pitch for the custom bouquet builder (`/build`).
- `OrderCta.tsx`: closing call to action.

The guide teaser and the reviews strip live in their own features
(`features/guide`, `features/reviews`).

## State

- `state/useNow.ts`: current time on an interval.
- `state/useUpcomingGraduations.ts`: stations whose ceremony is still ahead,
  with Nairobi-time date parts. A station drops off once its day is over; when
  none are left the hero ticket hides and the calendar shows an empty state.
