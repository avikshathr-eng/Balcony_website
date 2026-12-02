"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { WaitlistSignupRow } from "@/lib/supabase-admin";
import { betaStatusValues } from "@/lib/admin-schema";

export function AdminTable({ rows }: { rows: WaitlistSignupRow[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function updateStatus(id: string, status: string) {
    setPendingId(id);
    await fetch(`/api/admin/signups/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ betaInvitationStatus: status }),
    });
    setPendingId(null);
    startTransition(() => router.refresh());
  }

  async function saveNotes(id: string, notes: string) {
    setPendingId(id);
    await fetch(`/api/admin/signups/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ adminNotes: notes }),
    });
    setPendingId(null);
    startTransition(() => router.refresh());
  }

  async function deleteRow(id: string) {
    if (!confirm("Permanently delete this signup? This cannot be undone.")) return;
    setPendingId(id);
    await fetch(`/api/admin/signups/${id}`, { method: "DELETE" });
    setPendingId(null);
    startTransition(() => router.refresh());
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-balcony-border text-left text-white/60">
            <th className="p-2">Name</th>
            <th className="p-2">Email</th>
            <th className="p-2">Country</th>
            <th className="p-2">Beta?</th>
            <th className="p-2">Marketing</th>
            <th className="p-2">Status</th>
            <th className="p-2">Notes</th>
            <th className="p-2">Joined</th>
            <th className="p-2"></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-balcony-border/50 align-top text-white/85">
              <td className="p-2">{row.name}</td>
              <td className="p-2">{row.email}</td>
              <td className="p-2">{row.country}</td>
              <td className="p-2">{row.wants_beta ? "Yes" : "No"}</td>
              <td className="p-2">{row.marketing_consent ? "Yes" : "No"}</td>
              <td className="p-2">
                <select
                  defaultValue={row.beta_invitation_status}
                  disabled={isPending && pendingId === row.id}
                  onChange={(e) => updateStatus(row.id, e.target.value)}
                  className="rounded border border-balcony-border bg-balcony-card px-2 py-1"
                >
                  {betaStatusValues.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </td>
              <td className="p-2">
                <textarea
                  defaultValue={row.admin_notes ?? ""}
                  onBlur={(e) => {
                    if (e.target.value !== (row.admin_notes ?? "")) {
                      saveNotes(row.id, e.target.value);
                    }
                  }}
                  rows={2}
                  className="w-48 rounded border border-balcony-border bg-balcony-card px-2 py-1 text-xs"
                  placeholder="Invitation sent, feedback, etc."
                />
              </td>
              <td className="p-2 whitespace-nowrap text-xs text-white/50">
                {new Date(row.created_at).toLocaleString()}
              </td>
              <td className="p-2">
                <button
                  type="button"
                  onClick={() => deleteRow(row.id)}
                  disabled={isPending && pendingId === row.id}
                  className="rounded border border-balcony-red px-2 py-1 text-xs text-balcony-red hover:bg-balcony-red hover:text-white"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p className="p-4 text-white/50">No signups yet.</p>}
    </div>
  );
}
