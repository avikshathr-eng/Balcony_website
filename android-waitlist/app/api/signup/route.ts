import { checkBotId } from "botid/server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { signupSchema } from "@/lib/signup-schema";

export async function POST(request: NextRequest) {
  const verification = await checkBotId();
  if (verification.isBot) {
    return NextResponse.json({ error: "Request blocked." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors = z.flattenError(parsed.error).fieldErrors;
    return NextResponse.json({ error: "Invalid input.", fieldErrors }, { status: 400 });
  }

  const { name, email, country, wantsBeta, marketingConsent } = parsed.data;

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("android_waitlist_signups").insert({
    name,
    email,
    country,
    wants_beta: wantsBeta,
    marketing_consent: marketingConsent,
    marketing_consent_at: marketingConsent ? new Date().toISOString() : null,
  });

  if (error) {
    // Postgres unique_violation on the email column — treat as a friendly
    // "already on the list" response rather than an error, since the
    // person's intent (join the waitlist) is already satisfied.
    if (error.code === "23505") {
      return NextResponse.json({ status: "already_registered" }, { status: 200 });
    }
    console.error("Signup insert failed:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }

  return NextResponse.json({ status: "registered" }, { status: 201 });
}
