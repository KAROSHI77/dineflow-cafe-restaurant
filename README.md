# DineFlow — Real-Time Café & Restaurant Ordering Website

A full-stack, customer-facing café and restaurant ordering website built with **Node.js, Express, built-in SQLite (`node:sqlite`), and Server-Sent Events (SSE)** — designed as a polished freelance portfolio project.

## Customer Features
- **Interactive Menu & Filters**: Category tabs, search, dietary filters (`Vegan`, `Gluten-Free`, `Dairy-Free`), and dish preparation time badges.
- **Dish Customization**: Select milk choice, spice level, or add-ons with live price updates, quantity controls, and special instructions.
- **Dine-In Table Mode**: Supports `?table=4` URL links or one-click table selection (`Table 1–12`) with waived packaging fees.
- **Smart Cart & Checkout**: Promo code engine (`WELCOME10`, `DINE50`, `CAFE20`), 5% GST calculation, and Dine-in / Pickup / Delivery checkout.
- **Live Real-Time Order Tracker**: Orders persist in SQLite and automatically stream live status updates (`Order Placed → Confirmed → Preparing → Ready`) to the customer UI via SSE, complete with printable receipts and 1-click **Order Again**.
- **Table Reservations**: Instant booking form with seating preference (`Indoor`, `Garden Patio`, `Window Booth`) and booking confirmation code.

## Run Locally
```bash
npm install
npm start
```
Then open **`http://localhost:3000/`** (or **`http://localhost:3000/?table=4`** for Dine-in table mode).

> **Requirements:** Node.js `v22.5+` (verified on `v24.14.0` using built-in `node:sqlite`).

## Project Files
- `server.js` — Express API, static server, and real-time order lifecycle SSE broadcaster
- `db.js` — SQLite schema (`data/dineflow.db`), menu/promo seed data, and order/reservation persistence
- `sse.js` — Server-Sent Events stream manager
- `public/index.html` — Customer storefront, cart drawer, customization, checkout, reservation & tracker modals
- `public/css/styles.css` — Forest-green & cream responsive design + print receipt styles
- `public/js/storefront.js` & `public/js/common.js` — Customer UI logic and real-time SSE client
