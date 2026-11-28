# cmchristmas.com

Connor & Madeline's family Christmas list.

- **Guests** browse the list without signing in (no store links, no claim status).
- **Family** sign in with an emailed link/code (invite-only), see store links, and claim gifts. Everyone else gets an email when something is claimed.
- **Admins** (Connor & Madeline) manage gifts and invites at `/admin`. They never see claims; they just get a "someone claimed a gift" email.
- `/preview` lets you click through as guest, family, or admin with pretend claims.

## Stack
Next.js on Vercel · Supabase (Postgres, Auth, row-level security) · Resend email · Cloudflare DNS.

Schema and privacy rules: `supabase/migrations/`. This year's import: `supabase/seed/2026_list.sql`.

## Env vars (Vercel)
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`, `EMAIL_FROM`, `RESEND_API_KEY`.
Without `RESEND_API_KEY`, claim emails are logged instead of sent.
