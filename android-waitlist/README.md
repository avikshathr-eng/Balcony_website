# Balcony Android Waitlist

The Android QR destination for Balcony's Early Bird campaign poster. A single mobile-first page
that collects early-access signups, explains the shared iOS+Android Early Bird offer, and
captures interest in Google Play closed beta testing.

This is a standalone Next.js app, deployed as its **own, separate Vercel project**
(`balcony-android-waitlist`) with its **own, dedicated Supabase project**. It does not touch the
existing static marketing site (`/index.html` etc. one level up) or any production Balcony app
data — there is no production Balcony database connected here at all.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · Supabase (Postgres) · Vercel · `botid` bot
protection · Vitest

## Local development

```bash
npm install
cp .env.example .env.local   # or: vercel env pull --yes
npm run dev
```

Open http://localhost:3000.

## Database setup

The schema lives in `supabase/migrations/0001_init.sql`. It creates a single table,
`android_waitlist_signups`, with Row Level Security enabled and **zero grant policies** — every
read/write goes through the Next.js server using the service-role key, which bypasses RLS by
design. There is no way for `anon`/`authenticated` roles to read any signup.

Apply the migration against the Supabase project once it's provisioned (see below), e.g. via the
Supabase SQL editor or the Supabase CLI:

```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

## Provisioning Supabase + deploying to Vercel

1. From this directory, link a Vercel project (already done once as
   `avikshathr-engs-projects/balcony-android-waitlist` — re-run only if re-linking):
   ```bash
   vercel link
   ```
2. Provision a dedicated Supabase project through the Vercel Marketplace:
   ```bash
   vercel integration add supabase --no-claim
   ```
   This is a **native Marketplace integration** — the first time you run it, Vercel may require
   you to accept Supabase's marketplace terms in a browser (the CLI prints a `verification_uri`).
   Open that link, accept, then re-run the command above.
3. Pull the provisioned env vars locally:
   ```bash
   vercel env pull --yes
   ```
4. Set the two admin credentials (not provisioned automatically):
   ```bash
   vercel env add ADMIN_USERNAME
   vercel env add ADMIN_PASSWORD
   ```
5. Apply the database migration (see above).
6. Deploy:
   ```bash
   vercel deploy          # preview
   vercel deploy --prod   # production — only when you're ready to go live
   ```

## Admin

`/admin` lists every signup and lets you move beta testers through
`none → selected → invited → confirmed/declined`, attach free-text notes (e.g. "invite sent
11/10", feedback summaries), and delete a record on request. It's protected by HTTP Basic Auth
using the `ADMIN_USERNAME`/`ADMIN_PASSWORD` env vars — there's no other login system.

`/api/admin/export` streams a CSV of everyone who checked "I'd love to become an Android beta
tester" — name, email, country, status, consent, signup date — for sending Google Play closed
testing invitations. The waitlist itself does **not** satisfy Google's testing requirements; you
still need to invite selected testers through the Play Console and track their acceptance.

## Custom domain

In the Vercel dashboard for `balcony-android-waitlist`: **Settings → Domains → Add**, then follow
the DNS instructions (usually a `CNAME` to `cname.vercel-dns.com`, or an `A` record if it's an
apex domain). HTTPS is provisioned automatically. Once attached, update `NEXT_PUBLIC_SITE_URL` in
your Vercel env vars to the new domain and redeploy.

## Turning the URL into a QR code

Once deployed, generate a QR code for the production URL (e.g.
`https://balcony-android-waitlist.vercel.app` or your custom domain) using any QR generator —
for example [qr-code-generator.com](https://www.qr-code-generator.com) or the `qrcode` npm CLI:

```bash
npx qrcode "https://your-production-url" -o android-qr.png
```

Replace the Android QR on the existing promo poster with this image.

## Testing

```bash
npm run typecheck
npm run lint
npm run build
npm test
```

Tests cover: duplicate-email handling, signup field/honeypot validation, and admin route
authentication (no credentials / wrong credentials / correct credentials / unconfigured admin).

## What's intentionally out of scope here

Per the original project requirements, none of the following is implemented — all of it needs
explicit approval and, in most cases, access to the actual Balcony app backend (which lives
outside this repo):

- **Email verification** — not sent in v1. `email_verified` exists as an unused column so it can
  be wired up later without a migration.
- **Linking a waitlist signup to a real Balcony account.**
- **Auto-awarding the 1,500 Early Bird points, reserving one of the 100 reward slots, or enabling
  redemption.** This waitlist only collects intent to join; it has no connection to Balcony's
  production points/CRED system, which isn't present in this repository.
- **Production deploys.** Nothing here has been deployed to `--prod`.
