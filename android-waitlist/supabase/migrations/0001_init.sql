-- Balcony Android Waitlist — initial schema
-- This is a dedicated, isolated database for the Android waitlist/Early Bird
-- campaign landing page only. It does not contain and must never be merged
-- with the production Balcony app's accounts or points/CRED tables.

create extension if not exists pgcrypto;

create table if not exists android_waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  -- email is stored normalized (trimmed + lowercased) by the API layer,
  -- so the unique constraint below reliably prevents duplicate signups.
  email text not null,
  country text not null check (country in ('IN', 'US', 'OTHER')),
  wants_beta boolean not null default false,
  marketing_consent boolean not null default false,
  marketing_consent_at timestamptz,
  -- Unused in v1 — no verification email is sent. Kept so real
  -- verification can be added later without a schema migration.
  email_verified boolean not null default false,
  beta_invitation_status text not null default 'none'
    check (beta_invitation_status in ('none', 'selected', 'invited', 'confirmed', 'declined')),
  beta_invited_at timestamptz,
  beta_confirmed_at timestamptz,
  admin_notes text,
  created_at timestamptz not null default now(),
  constraint android_waitlist_signups_email_key unique (email)
);

create index if not exists android_waitlist_signups_created_at_idx
  on android_waitlist_signups (created_at desc);

create index if not exists android_waitlist_signups_beta_status_idx
  on android_waitlist_signups (beta_invitation_status)
  where wants_beta = true;

-- Row Level Security: enabled with zero grant policies on purpose.
-- The anon and authenticated roles get no access at all — every read and
-- write goes through the Next.js server using the service-role key, which
-- bypasses RLS. This means there is no public policy to misconfigure:
-- "no publicly readable user records" holds by construction.
alter table android_waitlist_signups enable row level security;
