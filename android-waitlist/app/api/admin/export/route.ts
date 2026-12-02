import { NextResponse, connection } from "next/server";
import { getSupabaseAdmin, type WaitlistSignupRow } from "@/lib/supabase-admin";

function csvEscape(value: string) {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

const columns: { header: string; get: (row: WaitlistSignupRow) => string }[] = [
  { header: "name", get: (r) => r.name },
  { header: "email", get: (r) => r.email },
  { header: "country", get: (r) => r.country },
  { header: "wants_beta", get: (r) => String(r.wants_beta) },
  { header: "beta_invitation_status", get: (r) => r.beta_invitation_status },
  { header: "marketing_consent", get: (r) => String(r.marketing_consent) },
  { header: "created_at", get: (r) => r.created_at },
];

export async function GET() {
  // Reads live, admin-only data on every request — never prerender or cache.
  await connection();

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("android_waitlist_signups")
    .select("*")
    .eq("wants_beta", true)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Admin export failed:", error);
    return NextResponse.json({ error: "Export failed." }, { status: 500 });
  }

  const rows = (data ?? []) as WaitlistSignupRow[];
  const lines = [
    columns.map((c) => c.header).join(","),
    ...rows.map((row) => columns.map((c) => csvEscape(c.get(row))).join(",")),
  ];

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="balcony-android-beta-testers-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
