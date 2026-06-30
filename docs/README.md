# SmartTab 🍽️

**SmartTab** is a production-ready SaaS platform for the Algerian restaurant market, enabling restaurants to create dynamic QR-code menus and manage live orders in real time — with a subscription system adapted to local payment realities (CCP / Baridimob).

---

## 📌 Project Status

> Early-stage / Pre-development — Specification & Architecture phase

---

## 🎯 The Problem

Most restaurants in Algeria still rely on printed paper menus:
- Costly and slow to update prices or items.
- No way to track orders digitally.
- No real-time communication between front-of-house and kitchen.
- International SaaS solutions don't support local payment methods (Stripe/PayPal are not viable here).

## 💡 The Solution

SmartTab gives restaurant owners a simple way to:
1. Create a digital, mobile-friendly menu accessible via QR code.
2. Receive and manage orders live, with a real-time Kitchen Display System.
3. Subscribe and pay using **CCP / Baridimob**, the payment methods Algerian business owners already use — via a semi-automated proof-of-payment approval workflow.

---

## ✨ Core Features

### For Restaurant Owners (Tenant Dashboard)
- Menu Management (categories, items, prices in DA, images, availability toggle).
- Auto-generated QR codes (restaurant-level or per-table).
- Live Order Management Panel.
- Optional "done-for-you" onboarding (admin can set up the first menu for the owner).

### For Customers (Public QR Menu)
- No login required — scan, browse, order.
- Mobile-first, lightweight, optimized for slow 3G/4G connections (PWA / offline-friendly).
- WhatsApp ordering fallback for customers without QR/smartphone access.

### Kitchen Display System (KDS)
- Real-time order notifications via Laravel Reverb (WebSockets).
- Sound alert + instant screen update — no refresh needed.
- Order lifecycle: `Pending → Preparing → Ready`.

### Subscription & Billing (Algeria-adapted)
- 7-day free trial, no card required.
- Tiered plans: **Starter**, **Pro**, **Premium** (see [architector.md](./architector.md) for pricing).
- Manual payment proof upload (CCP slip / Baridimob screenshot) → Super-Admin review → Approve/Reject.
- Instant WhatsApp/Telegram alert to admin on new proof submission, with a 24h approval SLA.

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Backend | Laravel 11 (API) |
| Frontend (Client Menu) | React.js + Tailwind CSS (PWA) |
| Frontend (Dashboards) | React.js + Tailwind CSS |
| Database | MySQL |
| Multi-Tenancy | `stancl/tenancy` (single-database, tenant_id scoping) |
| Real-Time | Laravel Reverb (WebSockets) |
| Auth | Laravel Sanctum |
| Hosting | VPS (required for Reverb persistent connections + wildcard SSL) |

> Full technical breakdown in [`architector.md`](./architector.md)

---

## 🗺 Go-to-Market Plan (Summary)

- **Pilot phase:** 5–10 restaurants in one major city (Algiers / Oran / Constantine), extended free trial in exchange for feedback + testimonial.
- **Sales tool:** 30–60 second demo video showing the full scan → order → kitchen flow.
- **Pitch angle:** Cost of reprinting paper menus vs. SmartTab subscription (ROI argument).
- **Differentiation:** Local Darija support + WhatsApp-based customer service vs. regional (Egyptian/Tunisian) competitors.

---

## 📂 Project Structure (planned)

```
smarttab/
├── app/                  # Laravel backend (API, models, services)
├── routes/
│   ├── central.php       # Main domain routes (landing, super-admin)
│   └── tenant.php        # Subdomain/tenant routes
├── resources/
│   └── tenant-dashboard/ # React app - restaurant dashboard
├── client-menu/          # React PWA - public customer-facing menu
├── database/
│   └── migrations/
└── architector.md        # Full technical architecture
```

---

## 🚀 Getting Started

> To be completed once development begins (Step 1: Database Architecture and Migrations).

---

## 📄 License

Proprietary — All rights reserved.