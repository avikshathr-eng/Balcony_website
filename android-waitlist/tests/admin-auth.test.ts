import { describe, expect, it, beforeEach, afterEach } from "vitest";
import type { NextRequest } from "next/server";
import { proxy as middleware } from "@/proxy";

function makeRequest(authHeader?: string): NextRequest {
  return {
    headers: {
      get: (key: string) => (key.toLowerCase() === "authorization" ? authHeader ?? null : null),
    },
  } as unknown as NextRequest;
}

const originalUser = process.env.ADMIN_USERNAME;
const originalPass = process.env.ADMIN_PASSWORD;

beforeEach(() => {
  process.env.ADMIN_USERNAME = "admin";
  process.env.ADMIN_PASSWORD = "super-secret";
});

afterEach(() => {
  process.env.ADMIN_USERNAME = originalUser;
  process.env.ADMIN_PASSWORD = originalPass;
});

describe("admin middleware auth", () => {
  it("rejects requests with no Authorization header", () => {
    const res = middleware(makeRequest());
    expect(res.status).toBe(401);
  });

  it("rejects requests with wrong credentials", () => {
    const creds = Buffer.from("admin:wrong-password").toString("base64");
    const res = middleware(makeRequest(`Basic ${creds}`));
    expect(res.status).toBe(401);
  });

  it("allows requests with the correct credentials through", () => {
    const creds = Buffer.from("admin:super-secret").toString("base64");
    const res = middleware(makeRequest(`Basic ${creds}`));
    expect(res.status).toBe(200);
  });

  it("returns 503 if admin credentials are not configured", () => {
    delete process.env.ADMIN_USERNAME;
    delete process.env.ADMIN_PASSWORD;
    const res = middleware(makeRequest());
    expect(res.status).toBe(503);
  });
});
