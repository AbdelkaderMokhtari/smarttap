# SmartTab — Technical Architecture

This document defines the complete technical blueprint for SmartTab. It is the reference for all implementation work, broken into 7 domains.

---

## 1. Core Architecture (Multi-Tenancy)

- **Framework:** Laravel 11 + MySQL.
- **Multi-Tenancy strategy:** Single-database, tenant-scoped via `tenant_id` column, using the `stancl/tenancy` package.
  - *Rationale:* Lower hosting cost, simpler backups/maintenance, sufficient isolation for the target scale (small/medium Algerian restaurants). Multi-database adds operational complexity not justified at MVP stage.
- **Routing:**
  - Main domain (`smarttab.dz`) → Landing page, Super-Admin dashboard.
  - Tenant subdomains (`client.smarttab.dz`) → primary routing method.
  - Path-based fallback (`smarttab.dz/client`) → for environments/hosting where wildcard DNS or wildcard SSL isn't configured yet.
- **Auth:** Laravel Sanctum (token-based) for both Super-Admin and Tenant-owner authentication.

---

## 2. Subscription System (CCP / Baridimob Adapted)

### Plans

| Plan | Price | Target | Features |
|---|---|---|---|
| Starter | ~1500–2000 DA/month | Small cafés, sandwicheries | Single menu, no live order management |
| Pro | ~3000 DA/month | Standard restaurants | Full order management + KDS |
| Premium | ~25000 DA/year | Larger restaurants | Multi-table QR, analytics, priority support |

### Workflow

1. New restaurant registers → 7-day free trial, **no payment info required upfront**.
2. On trial expiry, account is redirected to a **Billing Page** displaying the owner's CCP/RIP and Baridimob credentials.
3. Owner uploads payment proof (Baridimob screenshot or scanned CCP slip) + enters transaction date/amount.
4. Subscription status → `pending`, account locked (read-only or fully blocked, TBD per UX).
5. **Super-Admin notification:** instant WhatsApp/Telegram message on new proof submission (avoids needing to manually check the dashboard).
6. Super-Admin reviews the proof image in the Central Dashboard:
   - **Approve** → activates tenant for X days (per plan), status → `active`.
   - **Reject** → status → `rejected`, with a reason shown to the owner.
7. **SLA commitment:** "Approved within 24h" displayed to tenant to manage expectations.

### Future consideration
- CIB/Edahabia integration once volume justifies the integration cost — not part of MVP.

---

## 3. Restaurant Dashboard (Tenant Space)

- **Menu Management (CRUD):**
  - Categories (e.g. Appetizers, Pizza, Drinks).
  - Items: name, price (DA), image, description, availability toggle.
- **QR Generator:**
  - One QR code per restaurant (default), or per-table QR codes (Premium).
- **Order Management Panel:** live feed of incoming orders, status updates.
- **Onboarding assist:** admin-assisted setup option — SmartTab team can populate the first menu on the owner's behalf to reduce adoption friction.

---

## 4. Client QR Menu (Public Mobile-First View)

- **Tech:** React.js PWA, Tailwind CSS.
- **Performance constraints:** must work on slow 3G/4G — compressed images, lazy loading, minimal JS payload, offline-first caching where possible.
- **Flow:**
  1. Customer scans QR code at their table.
  2. Browses menu (categories → items).
  3. Adds items to cart.
  4. Enters table number.
  5. Submits order — **no login required**.
- **Fallback channel:** WhatsApp ordering link, for customers without a smartphone/QR capability or in early rollout markets with lower smartphone penetration.

---

## 5. Kitchen Display System (Real-Time)

- **Tech:** Laravel Reverb (WebSockets) for broadcasting.
- **Workflow:** order submission triggers an instant broadcast event → KDS screen updates with no page refresh + plays a notification sound.
- **Order statuses:** `Pending → Preparing → Ready`.
- **Infra requirement:** Reverb requires a persistent process — **VPS hosting is mandatory** (not compatible with typical shared hosting).

---

## 6. Go-to-Market / Validation Layer

- **Pilot phase:** 5–10 restaurants in a single city (Algiers, Oran, or Constantine), offered an extended free trial in exchange for feedback and a testimonial/demo video.
- **Sales asset:** 30–60 second demo video covering the full scan → order → kitchen flow.
- **Pricing pitch:** cost comparison — reprinting paper menus (recurring cost) vs. SmartTab subscription (fixed, always up to date).
- **Competitive differentiation:** Darija-language support + WhatsApp-based customer service, vs. regional (Egyptian/Tunisian) SaaS competitors who typically lack this.
- **Expansion order:** start in major cities (better smartphone/internet penetration) before expanding to smaller markets.

---

## 7. Infrastructure Requirements

- **Hosting:** VPS required — due to:
  - Laravel Reverb persistent WebSocket connections.
  - Wildcard SSL certificate needed for tenant subdomains.
- **File storage:** local disk for MVP (payment proofs, menu item images); migration path to S3-compatible storage (e.g. DigitalOcean Spaces) planned for when scale requires it.
- **Database:** MySQL, single instance, tenant-scoped tables.

---

## Implementation Roadmap (High-Level)

1. **Database Architecture & Migrations** — tenants, plans, subscriptions, menus, categories, items, orders, order_items, payment_proofs.
2. **Multi-Tenancy Setup** — `stancl/tenancy` configuration, central vs tenant routes/middleware.
3. **Subscription & Billing Module** — trial logic, billing page, payment proof upload, Super-Admin approval flow.
4. **Tenant Dashboard** — menu CRUD, QR generation, order management UI.
5. **Public Client Menu (PWA)** — React storefront, cart, order submission, WhatsApp fallback.
6. **Real-Time Kitchen Display System** — Laravel Reverb setup, broadcast events, KDS UI with sound notifications.

---

*This document is the single source of truth for SmartTab's architecture. Update it as decisions evolve during implementation.*