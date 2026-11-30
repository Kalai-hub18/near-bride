# NearBride

Hyperlocal bridal and beauty services marketplace for Tamil Nadu. Expo (React Native) + TypeScript + Expo Router.

## Run

```bash
npm install
npx expo start        # scan the QR code with Expo Go on your phone
npm run typecheck
```

## Status

Phases 1-4 are built, and Phase 5 is built on local data, in development mode:

- Onboarding, register/login (stored on-device only, NOT secure)
- Location: current location, search by city/locality/PIN, add new places, saved addresses
- Home, 12 service categories, listings with filters and sorting
- Hyperlocal matching engine (`src/lib/matching.ts`): service match, coverage, travel radius, date, then a weighted score
- Provider profile (services, portfolio placeholders, coverage area)
- Provider dashboard: profile, services, coverage, hours, portfolio photos (stored on-device), booking requests, earnings
- Map view (OpenStreetMap), time-slot filter
- Booking: wedding plan with several providers, overlap warnings, accept/reject/confirm/start/complete/cancel

Phase 5 (admin tools, on local data):

- **Admin dashboard** (`/admin`): overview, specialist verification, complaints, reviews, commission settings.
  Demo login: `admin@nearbride.app` / `admin123` (seeded on-device in development mode only; remove before going live).
- **Verification**: new specialist profiles start as pending. Admins approve, reject (with a reason) or suspend. Rejected and suspended
  specialists are hidden from customers; saving a rejected profile resubmits it. Demo providers cannot be changed.
- **Commission**: a percent (0-30, default 10) is snapshotted on each booking when it is made. It is a record for reporting and is
  shown to specialists as a deduction from earnings. Customers are not charged and no payouts are made.
- **Reviews**: customers rate completed bookings once (1-5 stars plus an optional comment). Visible reviews feed the displayed
  rating (demo ratings count as the baseline). Admins can hide a review with a reason.
- **Complaints**: customer or specialist can report an accepted/confirmed/in-progress/completed/cancelled booking; admins resolve or dismiss with a note.
- **Notifications**: in-app inbox with an unread badge (booking changes, verification, reviews, complaints).

Not built yet: Supabase backend, shared photo storage, Razorpay, push notifications (alerts when the app is closed).
Double-booking checks, admin permissions and the admin password all live on-device; real multi-user protection and
admin-only access need the Supabase backend (row-level security).

All providers in `src/data/providers.ts` are fictional demo records and are labelled as such.

## Connecting a backend

Screens call only `src/services/api.ts`. Replace its function bodies with Supabase queries and set
`supabaseUrl` / `supabaseAnonKey` in `app.json` `extra` (or env) to leave development mode.
