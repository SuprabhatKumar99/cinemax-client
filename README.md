# CinemaX — Angular Frontend

> Premium luxury cinema booking UI built with Angular 17.  
> Dark noir aesthetic with gold accents, Playfair Display typography, and smooth animations.

---

## Pages Built

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | HomeComponent | Hero, genre filter, movie grid |
| `/movies/:id` | MovieDetailComponent | Poster hero, cast, city/date/showtime picker |
| `/booking/seats/:showId` | SeatSelectionComponent | Theater layout, seat states, booking summary |

---

## Quick Start

```bash
# Install dependencies
npm install

# Start dev server (proxies /api → localhost:8080 gateway)
npm start

# Open browser
open http://localhost:4200
```

Make sure the backend is running:
```bash
cd ../cinemax-microservices && docker-compose up -d
```

---

## Architecture

```
src/app/
├── core/
│   ├── models/index.ts           ← All TypeScript interfaces (Movie, Show, Seat, Booking...)
│   ├── services/api.service.ts   ← MovieService, BookingService, AuthService
│   └── interceptors/auth.interceptor.ts  ← Attaches JWT Bearer token to every request
├── shared/
│   └── components/navbar/        ← Sticky navbar with search + autocomplete
└── features/
    ├── home/                     ← Homepage with genre filter + movie grid
    ├── movies/movie-detail/      ← Movie page + showtime picker
    └── booking/seat-selection/   ← Theater seat layout + booking sidebar
```

---

## Design System

All tokens live in `src/styles.scss`:

| Token | Value | Usage |
|-------|-------|-------|
| `--bg-void` | `#050507` | Page background |
| `--bg-surface` | `#111118` | Cards, panels |
| `--gold-400` | `#f0b429` | Primary accent, CTAs |
| `--gold-dim` | `rgba(240,180,41,0.12)` | Hover backgrounds |
| `--font-display` | Playfair Display | Headings, titles |
| `--font-body` | DM Sans | Body, UI text |

---

## Seat States

| State | Color | Description |
|-------|-------|-------------|
| Available | Dark green | Can be selected |
| Selected | Gold | User has picked this seat |
| Locked | Dark yellow tint | Another user is in checkout |
| Booked | Dark purple | Already confirmed |

---

## Flow: Movie → Seats → Payment

```
HomeComponent
  → click movie card
MovieDetailComponent
  → pick city, date, language
  → click showtime
SeatSelectionComponent
  → click seats (up to 10)
  → "Proceed to Payment"
  → POST /api/v1/bookings/lock  (Redis Lua — atomic)
  → navigate to /booking/payment with lockToken in router state
PaymentComponent (extend next)
  → POST /api/v1/payments/initiate
  → Razorpay Checkout SDK
  → POST /api/v1/payments/verify
  → Booking confirmed → QR ticket
```

---

## Implemented

- `/auth/login` and `/auth/register` backed by the real auth-service endpoints
- Razorpay payment flow backed by `/payments/initiate` and `/payments/verify`
- `/bookings` history, pending cancellation, and confirmed-booking refund flow
- `/admin` dashboard and management UI using the backend admin, movie, theater, screen, and show endpoints
- JWT refresh/retry handling and admin-role route guard
- Same-origin production API configuration to match the supplied Nginx `/api/` proxy
- Real show lookup fallback for direct navigation to `/booking/seats/:showId`
- Poster fallback asset and corrected production build configuration

The frontend does not expose features that the supplied backend does not provide. For example, Google OAuth and movie-poster upload are not presented because the supplied auth configuration has no OAuth endpoint and the movie poster upload controller is commented out.
