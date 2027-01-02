# Supabase Setup — ArchConnect

Project: `https://rpbxuuwckzougdgzifrd.supabase.co`

## 1. Keys (backend `.env`)

Project Settings → API:

```
SUPABASE_URL=https://rpbxuuwckzougdgzifrd.supabase.co
SUPABASE_ANON_KEY=sb_publishable_FSfn3MC33Wj1HL1biF4H4g_rI7rMjan   # saved
SUPABASE_SERVICE_KEY=<sb_secret_...>                              # REPLACE + SAVE (Ctrl+S)
```

## 2. Create the database (one paste)

Dashboard → SQL Editor → New query → paste the full contents of `DATABASE.sql` → Run.
It creates tables, RLS policies, the signup trigger, realtime for chat, the designer-approval
columns, and the `project-files` storage bucket.

## 3. Roles & approval workflow

| Role   | Signup | Approval needed? | Capabilities |
|--------|--------|------------------|--------------|
| admin  | seeded | no               | approve/reject designers, change roles, delete users, platform stats, all client/designer powers |
| client | yes    | no — instant     | post requests, view proposals, hire designers, complete projects, rate, chat |
| designer | yes | **yes — admin approves** | pending designers can log in/browse but cannot submit proposals or appear in listings until approved |

## 4. Seed real users and data

```bash
cd archconnect-backend
npm run seed
```

Creates (idempotent):

| Account | Email | Password | State |
|---------|-------|----------|-------|
| Admin | admin@archconnect.com | Admin@12345 | active |
| Client | sara.khan@example.com | Client@123 | active |
| Client | bilal.ahmed@example.com | Client@123 | active |
| Designer | ayesha.malik@example.com | Designer@123 | approved |
| Designer | hamza.raza@example.com | Designer@123 | approved |
| Designer | zainab.qureshi@example.com | Designer@123 | approved |
| Designer | usman.tariq@example.com | Designer@123 | approved |
| Designer | fatima.noor@example.com | Designer@123 | **pending admin approval** |

Also seeds portfolios, two open requests, three completed projects + one active project
(with milestones and a chat conversation), and ratings — so homepage stats are real numbers.

## 5. Run

```bash
npm run dev        # API on http://localhost:5000
```

Frontend (`archconnect-frontend`): `npm run dev` → http://localhost:3000

## 6. Real platform numbers

- `GET /api/stats` (public) — homepage hero pulls approved designer count, completed project
  count and average rating from the database.
- `GET /api/admin/stats` (admin only) — full breakdown incl. pending approvals.

## 7. Admin API

- `GET /api/admin/pending-designers`
- `PUT /api/admin/designers/:id/approve` / `reject`
- `GET /api/admin/users`, `PUT /api/admin/users/:id/role`, `DELETE /api/admin/users/:id`

The admin dashboard panel (dashboard page when logged in as admin) exposes the approval queue UI.
