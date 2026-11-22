# EverAfter Backend Build Prompt

Copy everything below this line and paste it into the AI/agent that will build the backend.

---

Build the backend for an existing React + Vite wedding-planning SPA called **EverAfter**. The frontend is already finished and currently runs on an in-browser mock adapter. Your job is to replace that mock with a real, persistent API that the frontend can consume with **zero frontend changes**.

## 1. Fixed requirements

- Stack: **Spring Boot 3 (Java 17+) + MySQL 8 + Spring Data JPA + Spring Security + JJWT**, Maven, Lombok optional.
- Server port: **8080**. All endpoints are prefixed with **`/api`**. Frontend base URL is `http://localhost:8080/api`.
- Enable CORS for `http://localhost:5173` and `http://localhost:4173`, allow `GET, POST, PUT, PATCH, DELETE, OPTIONS`, allow header `Authorization` and `Content-Type`.
- All request/response bodies are JSON. Dates are ISO strings (`yyyy-MM-dd` for dates, ISO-8601 for timestamps). Amounts are integer LKR (no decimals). Currency: `LKR`.
- Passwords must never be returned in any response and must be stored with BCrypt. Seed the demo accounts with the plaintext passwords listed below (hash them at seed time).
- Provide a `data.sql`/Flyway migration that seeds **all** data in section 6 on every fresh database, idempotently.
- Return errors in this envelope (the frontend maps `code` and lowercase `message` to localized text):
  `{"timestamp":"...","status":404,"code":"RECORD_NOT_FOUND","message":"Record not found","errors":{"field":"message"}}`
  Use these codes: `INVALID_CREDENTIALS`, `EMAIL_ALREADY_REGISTERED`, `ACCOUNT_EXISTS`, `UNAUTHORIZED`, `FORBIDDEN`, `METHOD_NOT_ALLOWED`, `RECORD_NOT_FOUND`, `NOT_FOUND`, `BOOKING_NOT_FOUND`, `PAYMENT_NOT_FOUND`, `CHECKLIST_ITEM_NOT_FOUND`, `NOTIFICATION_NOT_FOUND`, `STATUS_REQUIRED`, `VALIDATION_ERROR`.
  Use exactly these status codes: login failure 401, duplicate email 409, unknown id 404, missing `status` on booking status update 400, unauthenticated 401, wrong role 403.

## 2. Auth contract (must match exactly)

`POST /api/auth/login` with `{"email":"...","password":"..."}` returns:

```json
{
  "accessToken": "<JWT>",
  "refreshToken": "<JWT>",
  "tokenType": "Bearer",
  "expiresIn": 3600,
  "user": { "id": 1, "name": "Amelia Director", "email": "admin@everafter.lk", "role": "ADMIN" },
  "message": "Login successful"
}
```

JWT payload claims: `id`, `email`, `role`, `name`. Access token valid 1 hour; refresh token valid 7 days.

- `POST /api/auth/register` — body `{"name","email","password","phone"?}`; always creates role `CUSTOMER`, status `ACTIVE`; returns the same payload with `message: "Account created"`; 409 if email exists.
- `POST /api/auth/refresh` — body `{"refreshToken":"..."}`; returns the same token payload.
- `POST /api/auth/logout` — returns `{"success":true}`.
- `GET /api/auth/me` — returns `{"id","name","email","role"}` from the access token.

Roles: `ADMIN`, `STAFF`, `CUSTOMER`. Public endpoints need no token. Customer portal endpoints require `CUSTOMER`. Admin management endpoints require `ADMIN` or `STAFF`. A customer must never be able to read or mutate another customer's bookings, payments, or schedules — scope every query by the JWT `id`.

## 3. Endpoint contract

All paths below are relative to `/api`.

### Public (no auth)

| Method | Path | Notes |
|---|---|---|
| GET | `/packages` | Query params: `search`, `active=true`, `featured=true`, `category`. `search` matches any string field case-insensitively. |
| GET | `/packages/{id}` | 404 `BOOKING_NOT_FOUND` style code `RECORD_NOT_FOUND` if missing. |
| GET | `/venues` | Same filters: `search`, `active`, `featured`, `category`. |
| GET | `/venues/{id}` | |
| GET | `/services` | Same filters. |
| GET | `/services/{id}` | |
| GET | `/gallery` | Filters `search`, `active`, `category`. |
| GET | `/gallery/{id}` | |
| GET | `/testimonials` | Only `approved=true AND active=true` for public callers; admins see all. |
| GET | `/testimonials/{id}` | |
| POST | `/contact` | Body `{"name","email","subject","message"}` (all strings). Returns `{"success":true,"reference":"ENQ-0001"}`; reference increments from contact row count. |
| POST | `/bookings/availability` | Body `{"date":"yyyy-MM-dd","venueId":number}`. Returns `{"available":boolean,"conflicts":[...]}`. A conflict is a booking with the same date and venue whose status is NOT `CANCELLED` or `REJECTED`. |
| POST | `/bookings` | See business rules in section 4. No auth required; returns full created booking. |

### Customer portal (JWT required, role CUSTOMER)

| Method | Path | Notes |
|---|---|---|
| GET | `/dashboard/customer` | Shape in section 5. |
| GET | `/bookings` | Scoped to JWT customer id. Filters: `customerId`, `status`, `from`, `to`. |
| GET | `/bookings/{id}` | Own bookings only. |
| POST | `/bookings/{id}/cancel-request` | Body `{"reason":"..."}`; sets status `CANCELLATION_REQUESTED`, stores `cancellationReason`. |
| GET | `/payments` | Only payments whose booking belongs to the JWT customer. Filter: `status`. |
| POST | `/payments` | Body `{"bookingId","amount","method","type","reference"?}`. Creates status `PENDING_VERIFICATION`, `submittedAt=now`, `verifiedAt=null`. |
| GET | `/schedules` | Only schedules whose booking belongs to the JWT customer. |
| GET | `/checklist` | All checklist items. |
| PATCH | `/checklist/{id}` | Partial update, typically `{"completed":true}`. 404 `CHECKLIST_ITEM_NOT_FOUND`. |
| GET | `/notifications` | All notifications, newest first. |
| PATCH | `/notifications/{id}/read` | Sets `read=true`. 404 `NOTIFICATION_NOT_FOUND`. |
| GET | `/profile` | Current user without password. |
| PUT | `/profile` | Partial update of name/email/phone; never change role. |

### Admin / staff (JWT required, role ADMIN or STAFF)

| Method | Path | Notes |
|---|---|---|
| GET | `/dashboard/admin` | Shape in section 5. |
| GET | `/reports/revenue`, `/reports/bookings`, `/reports/packages`, `/reports/venues`, `/reports/payments` | Arrays/objects described in section 5. |
| GET, POST | `/packages`, `/venues`, `/services`, `/gallery`, `/testimonials`, `/vendors`, `/users`, `/schedules`, `/customers` | Full CRUD: `GET /resource`, `GET /resource/{id}`, `POST /resource`, `PUT /resource/{id}`, `DELETE /resource/{id}`. POST returns 201 with created row; PUT returns the updated row; DELETE returns `{"success":true}`. List supports `search`, `active`, `featured`, `category` where those fields exist. |
| GET | `/bookings` | Admins see all customers' bookings; optional `customerId` filter. |
| PATCH | `/bookings/{id}/status` | Body `{"status":"...","reason":"..."}`. Missing/blank `status` → 400 `STATUS_REQUIRED`. `reason` is stored as `rejectionReason`. |
| POST | `/bookings/{id}/cancel-request` | Same as customer version. |
| GET | `/payments` | All payments, optional `status` filter. |
| PATCH | `/payments/{id}/verify` | Body `{}`. Side effects in section 4. |
| GET, PUT | `/settings` | System settings singleton. |

## 4. Business rules

1. **Booking creation**: re-check availability server-side (never trust the client). Compute `totalPrice = package.price + venue.price + SUM(service.price for each serviceId)`. Treat a missing price as 0. `depositRequired = Math.round(totalPrice * settings.depositPercentage / 100)`. Set `status=PENDING`, `paymentStatus=PENDING`, `depositPaid=0`, `createdAt=now`, `customerId` from JWT (fall back to customer with email from body if anonymous), and denormalized `customerName`, `packageName`, `venueName`, `services[]` names. Generate `reference = EA-<currentYear>-<3-digit sequence>` e.g. `EA-2026-001`. Return 201 with the created booking.
2. **Booking status workflow**: allowed values `PENDING`, `CONFIRMED`, `REJECTED`, `COMPLETED`, `CANCELLATION_REQUESTED`, `CANCELLED`. Only admins/staff may set these (customers may only trigger `CANCELLATION_REQUESTED` via the cancel-request endpoint).
3. **Payment verification**: set `status=VERIFIED`, `verifiedAt=now`; then `booking.depositPaid += payment.amount`; then `booking.paymentStatus = booking.depositPaid >= booking.totalPrice ? "PAID" : "PARTIAL"`. Do this in one transaction.
4. **Payment statuses**: `PENDING_VERIFICATION`, `VERIFIED`, `REJECTED`. Types: `DEPOSIT`, `FULL`, `BALANCE`. Methods: `BANK_TRANSFER`, `CARD`, `CASH`.
5. **Deposit percentage and cancellation policy come from `/settings`**, never hardcoded in the client.
6. `active`, `featured`, `approved` booleans must be honored on public list queries.

## 5. Dashboard / report response shapes

`GET /dashboard/customer`:

```json
{
  "totalBookings": 0,
  "upcomingWedding": null,
  "activeBookings": 0,
  "paymentSummary": { "paid": 0, "outstanding": 0, "total": 0 },
  "preparationProgress": { "completed": 0, "total": 0, "percentage": 0 },
  "recentNotifications": [],
  "recentBookings": []
}
```

`upcomingWedding` = earliest booking where `date >= today` and `status != CANCELLED`. `activeBookings` = statuses `PENDING` or `CONFIRMED`. `paid = SUM(depositPaid)` for the customer; `total = SUM(totalPrice)`; `outstanding = max(0, total - paid)`. Progress uses all checklist rows. Recent lists are limited to 4 and 5.

`GET /dashboard/admin`:

```json
{
  "totalRevenue": 0,
  "totalBookings": 0,
  "pendingBookings": 0,
  "confirmedWeddings": 0,
  "totalCustomers": 0,
  "upcomingWeddings": 0,
  "revenueSeries": [ { "month": "Jun", "revenue": 0, "bookings": 0 } ],
  "bookingSeries": [ { "month": "Jun", "bookings": 0, "confirmed": 0 } ],
  "popularPackages": [ { "name": "", "bookings": 0, "revenue": 0 } ],
  "venueUtilization": [ { "name": "", "bookings": 0, "capacity": 0 } ],
  "paymentSummary": { "verified": 0, "pendingVerification": 0, "outstanding": 0 },
  "recentBookings": [],
  "recentPayments": []
}
```

`totalRevenue = SUM(amount) where payment.status=VERIFIED`. `pendingBookings` = status `PENDING`. `confirmedWeddings` = status `CONFIRMED`. `upcomingWeddings` = `date >= today` and status != `CANCELLED`. `popularPackages` = per package, count bookings and sum `totalPrice`, drop zero-count rows. `venueUtilization` = per venue, booking count and capacity. `outstanding = SUM(max(0, totalPrice - depositPaid))` across bookings.

Report endpoints return: `/reports/revenue` → `revenueSeries`; `/reports/bookings` → `bookingSeries`; `/reports/packages` → `popularPackages`; `/reports/venues` → `venueUtilization`; `/reports/payments` → `paymentSummary`.

Seed the 6-month series in `revenueSeries` exactly as: Jun 620000/3, Jul 495000/2, Aug 870000/4, Sep 640000/3, Oct 1150000/5, Nov 980000/4. `bookingSeries.confirmed = Math.round(bookings * 0.7)`.

## 6. Exact seed data (from the frontend mock)

Load these as the initial rows. Text below is the English source; store it verbatim.

### users (password is plaintext here — BCrypt-hash it in the database)

| id | name | email | password | role | status | lastLogin |
|---|---|---|---|---|---|---|
| 1 | Amelia Director | admin@everafter.lk | admin123 | ADMIN | ACTIVE | 2026-11-20T09:12:00 |
| 2 | Daniel Staff | staff@everafter.lk | staff123 | STAFF | ACTIVE | 2026-11-19T14:30:00 |
| 3 | Nethmi Perera | customer@everafter.lk | customer123 | CUSTOMER | ACTIVE | 2026-11-18T11:05:00 |
| 4 | Kavindi Silva | kavindi@example.com | customer123 | CUSTOMER | ACTIVE | 2026-11-10T16:45:00 |
| 5 | Ruwan Jayawardena | ruwan@example.com | customer123 | CUSTOMER | ACTIVE | 2026-10-28T08:20:00 |

Demo login credentials shown in the frontend: `admin@everafter.lk / admin123` and `customer@everafter.lk / customer123`.

### packages

| id | name | slug | category | tagline | description | price | duration | capacity | includes[] | image | featured | active | rating |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | The Intimate Vow | the-intimate-vow | Intimate | A beautifully simple celebration for those closest to you. | An intimate gathering designed around the two of you and your nearest circle. Every detail is considered, from the floral palette to the final toast. | 285000 | 6 hours | Up to 60 guests | Dedicated wedding coordinator; Venue styling & floral arrangements; Professional photography (4 hours); Celebrant ceremony direction; Personalised invitations | https://images.unsplash.com/photo-1465495976277-4387d4b0e4a6?auto=format&fit=crop&w=1200&q=80 | true | true | 4.9 |
| 2 | The Garden Soirée | the-garden-soiree | Garden | Golden hour, garden blooms and an evening to remember. | A garden celebration layered with seasonal blooms, soft candlelight and an effortless flow from ceremony to dinner. | 495000 | 9 hours | Up to 150 guests | Full planning & on-day coordination; Garden ceremony design; Professional photography & videography; Live acoustic duo; Custom menu tasting; Guest favours | https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=1200&q=80 | true | true | 4.8 |
| 3 | The Grand Affair | the-grand-affair | Luxury | A grand, editorial celebration made for a hundred memories. | Our signature full-service package. From the first moodboard to the last dance, we create a wedding that feels unmistakably yours. | 895000 | 12 hours | Up to 300 guests | Full-service wedding design; Luxury venue styling & installations; Photography, videography & drone; Live band and DJ; Dedicated bridal stylist; Guest experience management | https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1200&q=80 | true | true | 5.0 |
| 4 | The Heritage Ceremony | the-heritage-ceremony | Traditional | Timeless rituals, honouring the traditions you hold dear. | A graceful traditional ceremony with cultural rituals, thoughtful coordination and a warm, family-first atmosphere. | 375000 | 8 hours | Up to 200 guests | Traditional ceremony coordination; Cultural décor & floral styling; Photography (6 hours); Traditional entertainment; Guest seating & logistics | https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=80 | false | true | 4.7 |
| 5 | The Destination Escape | the-destination-escape | Destination | Say I do somewhere you have always dreamed of. | A destination celebration with full travel coordination, local vendor curation and a seamless guest experience. | 1250000 | 3 days | Up to 120 guests | Destination planning & logistics; Guest travel coordination; Welcome event & farewell brunch; Full photography coverage; On-site coordination team | https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=1200&q=80 | false | true | 4.9 |

All packages have `images: []`.

### venues

| id | name | location | type | capacity | price | description | image | amenities[] | featured | active |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | The Grand Ballroom | Colombo 07, Western Province | Ballroom | 350 | 185000 | A soaring ballroom with crystal chandeliers, gilded detailing and room for a truly grand celebration. | https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80 | Air conditioning; Bridal suite; Catering kitchen; Stage & dance floor; Parking | true | true |
| 2 | Garden of Roses | Nuwara Eliya, Central Province | Garden | 180 | 0 | An English-style garden framed by rose arches and mountain mist — a natural setting for a romantic ceremony. | https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80 | Garden ceremony space; Marquee; Bridal suite; Photography spots; Parking | true | true |
| 3 | The Ocean Terrace | Galle, Southern Province | Beachfront | 140 | 145000 | An open-air terrace overlooking the Indian Ocean, perfect for sunset ceremonies and long dinners under the stars. | https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=1200&q=80 | Ocean view; Open-air terrace; Catering kitchen; Bar; Accommodation | true | true |
| 4 | Heritage Courtyard | Kandy, Central Province | Heritage | 220 | 120000 | A restored colonial courtyard with arched colonnades, warm stone and an old-world sense of occasion. | https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80 | Courtyard; Heritage interiors; Bridal suite; Parking; Catering kitchen | false | true |

Note: the frontend mock has **no price** on venue 2, so it is treated as 0. Keep it 0 (or nullable→0) to preserve current totals. All venues have `images: []`.

### services

| id | name | category | description | price | priceUnit | image | icon | active |
|---|---|---|---|---|---|---|---|---|
| 1 | Wedding Photography | Photography | Editorial storytelling captured with care, from getting ready to the final dance. | 85000 | per event | https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80 | Camera | true |
| 2 | Floral & Décor | Decoration | Seasonal blooms and considered styling that bring your palette to life. | 120000 | per event | https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80 | Flower2 | true |
| 3 | Live Entertainment | Entertainment | Acoustic sets, live bands and DJs to set the tone for every moment. | 95000 | per event | https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80 | Music2 | true |
| 4 | Bridal Styling | Beauty | Personalised hair and makeup with a calm, considered getting-ready experience. | 45000 | per person | https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=900&q=80 | Sparkles | true |
| 5 | Catering & Menu Design | Catering | A menu shaped around you, beautifully plated and beautifully served. | 3500 | per guest | https://images.unsplash.com/photo-1465495976277-4387d4b0e4a6?auto=format&fit=crop&w=900&q=80 | UtensilsCrossed | true |
| 6 | Wedding Videography | Photography | Cinematic films that let you relive the day exactly as it felt. | 110000 | per event | https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=900&q=80 | Clapperboard | true |

### testimonials (all approved=true, active=true)

| id | customerName | eventDate | rating | comment | image |
|---|---|---|---|---|---|
| 1 | Anjali & Rohan | 2025-12-14 | 5 | EverAfter made the whole day feel effortless. Every detail was considered, and we were able to actually enjoy our wedding. | https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=300&q=80 |
| 2 | Mihiri & Nuwan | 2025-11-08 | 5 | The team understood exactly what we wanted and then made it better than we imagined. Our families still talk about it. | https://images.unsplash.com/photo-1532712938310-34cb3982ef74?auto=format&fit=crop&w=300&q=80 |
| 3 | Shanika & Dilshan | 2025-09-21 | 5 | Calm, professional and genuinely warm. The garden ceremony was everything we had pictured and more. | https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=300&q=80 |
| 4 | Kavindi & Asitha | 2025-08-02 | 4 | Beautiful styling and wonderful coordination. The planning process was organised and stress-free. | https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=300&q=80 |

### gallery (all active=true)

Use these 12 Unsplash photo IDs in order with `https://images.unsplash.com/<ID>?auto=format&fit=crop&w=900&q=80`:
`photo-1519741497674-611481863552`, `photo-1520854221256-17451cc331bf`, `photo-1532712938310-34cb3982ef74`, `photo-1522673607200-164d1b6ce486`, `photo-1519225421980-715cb0215aed`, `photo-1465495976277-4387d4b0e4a6`, `photo-1523438885200-e635ba2c371e`, `photo-1591604466107-ec97de577aff`, `photo-1511285560929-80b456fea0bc`, `photo-1583939003579-730e3918a45a`, `photo-1509927083803-4bd519298ac4`, `photo-1511795409834-ef04bbd61622`.

Titles cycle every 4: `A quiet first look`, `Under the arches`, `Golden hour`, `The reception table`.
Categories cycle every 4: `Ceremony`, `Reception`, `Portraits`, `Details`.

### bookings

| id | reference | customerId | customerName | email | phone | packageId | packageName | venueId | venueName | serviceIds | date | time | brideName | groomName | guestCount | notes | status | totalPrice | depositRequired | depositPaid | paymentStatus | createdAt |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | EA-2026-001 | 3 | Nethmi Perera | customer@everafter.lk | +94 77 123 4567 | 2 | The Garden Soirée | 2 | Garden of Roses | [1,2] | 2026-12-18 | 16:00 | Nethmi Perera | Kasun Fernando | 140 | We would love a soft ivory and dusty rose palette. | CONFIRMED | 705000 | 250000 | 250000 | PARTIAL | 2026-10-02T10:24:00 |
| 2 | EA-2026-002 | 4 | Kavindi Silva | kavindi@example.com | +94 77 987 6543 | 3 | The Grand Affair | 1 | The Grand Ballroom | [3,6] | 2027-01-24 | 17:30 | Kavindi Silva | Asitha Perera | 280 | Traditional ceremony followed by a formal reception. | PENDING | 1196000 | 400000 | 0 | PENDING | 2026-11-12T15:48:00 |
| 3 | EA-2026-003 | 5 | Ruwan Jayawardena | ruwan@example.com | +94 76 555 1234 | 1 | The Intimate Vow | 3 | The Ocean Terrace | [4] | 2026-11-29 | 15:00 | Dilani Wickramasinghe | Ruwan Jayawardena | 55 | Sunset ceremony, intimate dinner afterwards. | CONFIRMED | 419000 | 150000 | 150000 | PARTIAL | 2026-09-18T09:10:00 |
| 4 | EA-2026-004 | 3 | Nethmi Perera | customer@everafter.lk | +94 77 123 4567 | 4 | The Heritage Ceremony | 4 | Heritage Courtyard | [] | 2026-08-16 | 10:00 | Nethmi Perera | Kasun Fernando | 180 | (empty string) | COMPLETED | 495000 | 175000 | 495000 | PAID | 2026-05-04T12:00:00 |
| 5 | EA-2026-005 | 4 | Kavindi Silva | kavindi@example.com | +94 77 987 6543 | 5 | The Destination Escape | 3 | The Ocean Terrace | [1] | 2027-03-12 | 14:00 | Kavindi Silva | Asitha Perera | 90 | Destination-style weekend celebration. | PENDING | 1370000 | 500000 | 0 | PENDING | 2026-11-20T17:35:00 |

Also expose `services[]` names: booking 1 = `["Wedding Photography","Floral & Décor"]`, 2 = `["Live Entertainment","Wedding Videography"]`, 3 = `["Bridal Styling"]`, 4 = `[]`, 5 = `["Wedding Photography"]`.

### payments

| id | bookingId | reference | amount | method | type | status | submittedAt | verifiedAt |
|---|---|---|---|---|---|---|---|---|
| 1 | 1 | PAY-1001 | 250000 | BANK_TRANSFER | DEPOSIT | VERIFIED | 2026-10-05T10:00:00 | 2026-10-06T09:30:00 |
| 2 | 3 | PAY-1002 | 150000 | CARD | DEPOSIT | VERIFIED | 2026-09-20T11:20:00 | 2026-09-20T11:45:00 |
| 3 | 4 | PAY-1003 | 495000 | BANK_TRANSFER | FULL | VERIFIED | 2026-07-01T08:00:00 | 2026-07-02T10:00:00 |
| 4 | 2 | PAY-1004 | 200000 | BANK_TRANSFER | DEPOSIT | PENDING_VERIFICATION | 2026-11-21T13:10:00 | null |

### customers (mirror user ids 3, 4, 5)

| id | name | email | phone | status | joinedAt | bookings | totalSpent |
|---|---|---|---|---|---|---|---|
| 3 | Nethmi Perera | customer@everafter.lk | +94 77 123 4567 | ACTIVE | 2026-05-01T00:00:00 | 2 | 500000 |
| 4 | Kavindi Silva | kavindi@example.com | +94 77 000 0000 | ACTIVE | 2026-05-01T00:00:00 | 2 | 0 |
| 5 | Ruwan Jayawardena | ruwan@example.com | +94 77 000 0000 | ACTIVE | 2026-05-01T00:00:00 | 1 | 150000 |

`bookings` and `totalSpent` are derived (count of bookings, sum of `depositPaid`) — recompute them in the API response rather than storing stale values.

### vendors

| id | name | category | contactPerson | email | phone | status | rating |
|---|---|---|---|---|---|---|---|
| 1 | Bloom & Branch | Florist | Tharindi Silva | hello@bloombranch.lk | +94 11 222 3344 | ACTIVE | 4.9 |
| 2 | The String Quartet | Entertainment | Jason Perera | bookings@stringquartet.lk | +94 77 445 6677 | ACTIVE | 4.8 |
| 3 | Lens & Light Studio | Photography | Minoli Fernando | studio@lenslight.lk | +94 76 889 0011 | ACTIVE | 5.0 |
| 4 | Savour Catering | Catering | Ravi Menon | info@savour.lk | +94 11 334 5566 | INACTIVE | 4.6 |

### schedules

| id | bookingId | title | date | time | location | status | notes |
|---|---|---|---|---|---|---|---|
| 1 | 1 | Final design consultation | 2026-11-28 | 11:00 | EverAfter Studio | SCHEDULED | Confirm floral palette and seating plan. |
| 2 | 1 | Menu tasting | 2026-12-05 | 18:00 | Garden of Roses | SCHEDULED | (empty string) |
| 3 | 1 | Rehearsal | 2026-12-17 | 16:00 | Garden of Roses | SCHEDULED | Full ceremony run-through. |
| 4 | 2 | Initial consultation | 2026-11-25 | 10:30 | EverAfter Studio | SCHEDULED | (empty string) |

### checklist (all global, not per-customer)

| id | title | category | dueDate | completed |
|---|---|---|---|---|
| 1 | Confirm wedding date and venue | Planning | 2026-10-01 | true |
| 2 | Pay the booking deposit | Payments | 2026-10-10 | true |
| 3 | Finalise guest list | Planning | 2026-11-15 | true |
| 4 | Choose floral palette | Design | 2026-11-30 | false |
| 5 | Send invitations | Planning | 2026-12-01 | false |
| 6 | Menu tasting | Design | 2026-12-05 | false |
| 7 | Confirm final guest count | Planning | 2026-12-10 | false |
| 8 | Settle outstanding balance | Payments | 2026-12-15 | false |

### notifications

| id | title | message | type | read | createdAt |
|---|---|---|---|---|---|
| 1 | Booking confirmed | Your Garden of Roses booking has been confirmed. | SUCCESS | false | 2026-11-20T09:00:00 |
| 2 | Upcoming consultation | Final design consultation is scheduled for 28 November at 11:00. | INFO | false | 2026-11-19T14:20:00 |
| 3 | Payment received | We received your deposit payment of LKR 250,000. | PAYMENT | true | 2026-10-06T10:00:00 |
| 4 | Checklist reminder | Two planning tasks are coming up this week. | REMINDER | true | 2026-11-15T08:00:00 |

### settings (single row, id 1)

`studioName="EverAfter"`, `contactEmail="hello@everafter.lk"`, `contactPhone="+94 11 234 5678"`, `address="42 Garden Lane, Colombo 07, Sri Lanka"`, `currency="LKR"`, `depositPercentage=35`, `cancellationDays=14`, `businessHours="Mon – Sat, 9:00 AM – 6:00 PM"`, `aboutText="A wedding planning studio creating thoughtful, deeply personal celebrations."`

### contacts

Empty initially.

## 7. Suggested JPA entities

`User(id, name, email UNIQUE, passwordHash, role, status, lastLogin)`, `Customer(id, userId, name, email, phone, status, joinedAt)` (id must equal userId so the frontend links bookings), `Package(id, name, slug UNIQUE, category, tagline, description, price, duration, capacity, includes JSON, image, images JSON, featured, active, rating)`, `Venue(id, name, location, type, capacity, price, description, image, images JSON, amenities JSON, featured, active)`, `Service(id, name, category, description, price, priceUnit, image, icon, active)`, `Gallery(id, title, category, image, active)`, `Testimonial(id, customerName, eventDate, rating, comment, image, approved, active)`, `Booking(id, reference UNIQUE, customerId, customerName, email, phone, packageId, packageName, venueId, venueName, serviceIds JSON, services JSON, date, time, brideName, groomName, guestCount, notes, status, totalPrice, depositRequired, depositPaid, paymentStatus, rejectionReason, cancellationReason, createdAt)`, `Payment(id, bookingId, reference, amount, method, type, status, submittedAt, verifiedAt)`, `Vendor(id, name, category, contactPerson, email, phone, status, rating)`, `Schedule(id, bookingId, title, date, time, location, status, notes)`, `ChecklistItem(id, title, category, dueDate, completed)`, `Notification(id, title, message, type, read, createdAt)`, `Setting(id, ...settings fields)`, `Contact(id, name, email, subject, message, createdAt)`.

Use JPA `@ElementCollection` or a JSON column type for `includes`, `amenities`, `images`, `serviceIds`, `services` so they serialize back as arrays. Do not expose `passwordHash` in any DTO.

## 8. Deliverables and acceptance criteria

1. Maven project with `application.yml` (MySQL datasource, JWT secret from env with a dev default, `spring.jpa.hibernate.ddl-auto=update`, `spring.sql.init.mode=always`).
2. Entity, repository, DTO, service, controller, security config, global exception handler, data seeder.
3. `curl` examples or an `.http`/Postman collection covering: admin login, public package list, availability check, booking create, payment submit, payment verify, customer dashboard, admin dashboard, status update.
4. README section: how to run MySQL, create the `everafter` database, start the app, and switch the frontend by setting `VITE_USE_MOCK=false` in `frontend/.env`.
5. Verify all seeded rows load, all three demo logins work, role guards return 403 for wrong roles, payment verification updates the booking totals, and both dashboards return the exact shapes above.
6. Do not change any frontend file. If a response shape must differ, report it instead of changing the frontend.

## 9. Source of truth in the frontend

If any detail above is unclear, inspect these files (do not edit them):

- `frontend/src/config.js` — endpoint list and roles
- `frontend/src/services/api.js` — token storage, error mapping, refresh flow
- `frontend/src/services/mockAdapter.js` — exact routing and business behavior
- `frontend/src/services/mockData.js` — all seed values
- `frontend/src/i18n/locales/en/translation.json` (the `mock` block) — English text for seeded content
- `frontend/src/pages/public/Booking.jsx` — booking wizard payload and pricing
