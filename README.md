# Tile Inventory

Private carton-based tile inventory management for a tile shop.

## Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- Designed for Vercel

## Current phase

**Frontend only with in-browser sample data.**

- No database persistence yet (Neon PostgreSQL comes later)
- No real authentication yet (Owner / Assistant is a demo selector only)
- **No pricing, revenue, or payment tracking** — stock is measured in cartons only

## Features

- Dashboard: total designs, total cartons, low-stock alerts, recent sales
- Designs: add, edit, delete, search by design code
- Sizes: 25×40, 40×40, 30×60, 60×60, 60×120
- Record sales (deducts cartons; blocks insufficient stock)
- Restock and manual stock adjustment
- Sales history: design code, size, cartons, date, recorded-by admin

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy

Push to GitHub and connect the repo on Vercel.
