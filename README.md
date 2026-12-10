# Tile Inventory

Private carton-based tile inventory for two administrators.

## Stack

- Next.js App Router + TypeScript + Tailwind
- Neon PostgreSQL (`DATABASE_URL`)
- bcrypt password hashing + HTTP-only session cookies

## Auth

- Username/password only (no Google / email login)
- Owner: `olamilekan` (created via `/setup` first time)
- Assistant: typically `olasubomi` (created by owner under Administrators)
- No default passwords in source code

## Setup

1. Apply `migrations/001_tile_inventory.sql` in the Neon SQL editor (if tables are missing columns, align carefully — script uses `IF NOT EXISTS`).
2. Ensure Vercel has `DATABASE_URL`.
3. Open `/setup` once to create the owner password.
4. Sign in as owner and create the assistant under **Administrators**.

## Features

- Designs CRUD, search by code
- Sales with transactional stock deduction (no overselling)
- Restock / manual adjust + stock movement history
- Dashboard: totals, low stock, recent sales/activity
- Sales history without any pricing fields

## Scripts

```bash
npm install
npm run dev
npm run lint
npm run typecheck
npm run build
```
