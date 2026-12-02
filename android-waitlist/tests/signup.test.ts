import { describe, expect, it, vi, beforeEach } from "vitest";
import type { NextRequest } from "next/server";

const insertMock = vi.fn();
const fromMock = vi.fn(() => ({ insert: insertMock }));

vi.mock("botid/server", () => ({
  checkBotId: vi.fn().mockResolvedValue({ isBot: false }),
}));

vi.mock("@/lib/supabase-admin", () => ({
  getSupabaseAdmin: () => ({ from: fromMock }),
}));

function makeRequest(body: unknown): NextRequest {
  return { json: async () => body } as unknown as NextRequest;
}

beforeEach(() => {
  insertMock.mockReset();
  fromMock.mockClear();
});

describe("POST /api/signup validation", () => {
  it("rejects a signup with missing name, bad email, and invalid country", async () => {
    const { POST } = await import("@/app/api/signup/route");

    const res = await POST(
      makeRequest({
        name: "",
        email: "not-an-email",
        country: "XX",
        wantsBeta: false,
        marketingConsent: false,
      })
    );

    expect(res.status).toBe(400);
    expect(insertMock).not.toHaveBeenCalled();
  });

  it("rejects a signup whose honeypot field is filled in", async () => {
    const { POST } = await import("@/app/api/signup/route");

    const res = await POST(
      makeRequest({
        name: "Real Human",
        email: "person@example.com",
        country: "IN",
        website: "http://spam.example",
      })
    );

    expect(res.status).toBe(400);
    expect(insertMock).not.toHaveBeenCalled();
  });
});

describe("POST /api/signup duplicate handling", () => {
  it("treats a duplicate email as an already-registered success, not a new row", async () => {
    insertMock.mockResolvedValue({
      error: { code: "23505", message: "duplicate key value violates unique constraint" },
    });

    const { POST } = await import("@/app/api/signup/route");

    const res = await POST(
      makeRequest({
        name: "Jane Doe",
        email: "Jane@Example.com",
        country: "IN",
        wantsBeta: true,
        marketingConsent: false,
      })
    );

    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body).toEqual({ status: "already_registered" });
    expect(insertMock).toHaveBeenCalledTimes(1);
  });

  it("registers a genuinely new signup", async () => {
    insertMock.mockResolvedValue({ error: null });

    const { POST } = await import("@/app/api/signup/route");

    const res = await POST(
      makeRequest({
        name: "New Person",
        email: "new.person@example.com",
        country: "US",
        wantsBeta: false,
        marketingConsent: true,
      })
    );

    const body = await res.json();
    expect(res.status).toBe(201);
    expect(body).toEqual({ status: "registered" });
  });
});
