import { Suspense } from "react";
import { connection } from "next/server";
import { getSupabaseAdmin, type WaitlistSignupRow } from "@/lib/supabase-admin";
import { AdminTable } from "@/components/AdminTable";

export const metadata = {
  title: "Admin | Balcony Android Waitlist",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-5 py-10">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-white">Android Waitlist Admin</h1>
        <a
          href="/api/admin/export"
          className="rounded-lg bg-balcony-red px-4 py-2 text-sm font-bold text-white hover:bg-red-600"
        >
          Export Beta Testers CSV
        </a>
      </div>

      <Suspense fallback={<p className="text-white/60">Loading signups...</p>}>
        <AdminContent />
      </Suspense>
    </main>
  );
}

async function AdminContent() {
  // Reads live, admin-only data on every request — never prerender or cache.
  await connection();

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("android_waitlist_signups")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return <p className="text-balcony-red">Failed to load signups: {error.message}</p>;
  }

  const rows = (data ?? []) as WaitlistSignupRow[];
  const betaInterested = rows.filter((r) => r.wants_beta).length;

  return (
    <>
      <p className="text-sm text-white/60">
        {rows.length} total signups &middot; {betaInterested} interested in beta testing
      </p>
      <AdminTable rows={rows} />
    </>
  );
}
