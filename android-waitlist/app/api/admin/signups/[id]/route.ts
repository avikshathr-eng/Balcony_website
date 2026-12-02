import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { adminUpdateSchema } from "@/lib/admin-schema";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = adminUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input." }, { status: 400 });
  }

  const update: Record<string, unknown> = {};
  if (parsed.data.betaInvitationStatus !== undefined) {
    update.beta_invitation_status = parsed.data.betaInvitationStatus;
    if (parsed.data.betaInvitationStatus === "invited") {
      update.beta_invited_at = new Date().toISOString();
    }
    if (parsed.data.betaInvitationStatus === "confirmed") {
      update.beta_confirmed_at = new Date().toISOString();
    }
  }
  if (parsed.data.adminNotes !== undefined) {
    update.admin_notes = parsed.data.adminNotes;
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "No fields to update." }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("android_waitlist_signups").update(update).eq("id", id);

  if (error) {
    console.error("Admin update failed:", error);
    return NextResponse.json({ error: "Update failed." }, { status: 500 });
  }

  return NextResponse.json({ status: "ok" });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("android_waitlist_signups").delete().eq("id", id);

  if (error) {
    console.error("Admin delete failed:", error);
    return NextResponse.json({ error: "Delete failed." }, { status: 500 });
  }

  return NextResponse.json({ status: "deleted" });
}
