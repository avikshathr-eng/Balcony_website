import { createClient } from "@supabase/supabase-js";

/**
 * Server-only Supabase client using the service-role key.
 * Bypasses RLS by design — never import this from a Client Component,
 * never forward the service-role key to the browser.
 */
function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY env vars."
    );
  }

  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

let _adminClient: ReturnType<typeof createAdminClient> | null = null;

export function getSupabaseAdmin() {
  if (!_adminClient) {
    _adminClient = createAdminClient();
  }
  return _adminClient;
}

export type WaitlistSignupRow = {
  id: string;
  name: string;
  email: string;
  country: "IN" | "US" | "OTHER";
  wants_beta: boolean;
  marketing_consent: boolean;
  marketing_consent_at: string | null;
  email_verified: boolean;
  beta_invitation_status: "none" | "selected" | "invited" | "confirmed" | "declined";
  beta_invited_at: string | null;
  beta_confirmed_at: string | null;
  admin_notes: string | null;
  created_at: string;
};
