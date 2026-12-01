# ShopLedger Agent Guide

## Stack

- Node.js CommonJS application using Express 4 and body-parser.
- Server-rendered invoice HTML plus a static HTML/CSS/vanilla JavaScript frontend.
- JSON-file persistence in `data/db.json`; no database server or test framework dependency.

## Module map

- `routes/customers.js` — customer listing and Khata settlement HTTP endpoints.
- `routes/orders.js` — order listing, lookup, creation, cancellation, stock, pricing, and Khata orchestration.
- `routes/products.js` — product search/listing with stock and GST details, plus active coupons.
- `routes/reports.js` — dashboard, GST reconciliation, pricing preview, and admin export endpoints.
- `lib/coupons.js` — coupon normalization, validation, discount calculation, and active-coupon listing.
- `lib/dates.js` — Indian date formatting, date-key normalization, and fiscal-year calculation.
- `lib/inventory.js` — product lookup, sellable-stock checks, stock mutation, and inventory summaries.
- `lib/invoice.js` — invoice figure calculation and printable HTML rendering.
- `lib/ledger.js` — customer lookup, balances, Khata charges/reversals, and settlements.
- `lib/orders.js` — in-memory order creation, lookup, cancellation, and filtered listing.
- `lib/pricing.js` — subtotal, coupon discount, HSN-based tax, and billed-total calculation.
- `lib/reports.js` — dashboard aggregation and ledger-versus-invoice GST reconciliation.
- `lib/store.js` — synchronous reads/writes for `data/db.json` and audit-log updates.
- `lib/tax.js` — GST-rate resolution and CGST/SGST splitting.

## Commands

- Start the app: `npm start` (runs `node server.js`; default port 3000, overridable with `PORT`).
- Run tests: `node --test`

## Rules

1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; they use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket

Invoice total and GST breakdown do not match what the customer was billed.

Allowed files: `lib/invoice.js` (`lib/tax.js` only if truly needed).
