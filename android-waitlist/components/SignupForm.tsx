"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

type Country = "IN" | "US" | "OTHER";

type SubmitState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "error"; message: string }
  | { status: "registered" }
  | { status: "already_registered" };

export function SignupForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState<Country>("IN");
  const [wantsBeta, setWantsBeta] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<SubmitState>({ status: "idle" });

  if (state.status === "registered" || state.status === "already_registered") {
    return <ConfirmationCard alreadyRegistered={state.status === "already_registered"} />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState({ status: "submitting" });

    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, country, wantsBeta, marketingConsent, website }),
      });

      if (res.status === 201) {
        setState({ status: "registered" });
        return;
      }

      const data = await res.json().catch(() => null);

      if (res.ok && data?.status === "already_registered") {
        setState({ status: "already_registered" });
        return;
      }

      setState({
        status: "error",
        message: data?.error ?? "Something went wrong. Please try again.",
      });
    } catch {
      setState({ status: "error", message: "Network error. Please try again." });
    }
  }

  const submitting = state.status === "submitting";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" id="join">
      {/* Honeypot field — hidden from real users via CSS, bots that
          autofill every input will trip it. Server rejects a filled value. */}
      <div className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="website">Leave this field empty</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="name" className="text-sm font-semibold uppercase tracking-wide text-white/70">
          Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className="rounded-lg border border-balcony-border bg-balcony-card px-4 py-3 text-white placeholder:text-white/40 outline-none focus:border-balcony-yellow"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="text-sm font-semibold uppercase tracking-wide text-white/70">
          Google Play Email Address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          maxLength={254}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@gmail.com"
          className="rounded-lg border border-balcony-border bg-balcony-card px-4 py-3 text-white placeholder:text-white/40 outline-none focus:border-balcony-yellow"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="country" className="text-sm font-semibold uppercase tracking-wide text-white/70">
          Country
        </label>
        <select
          id="country"
          name="country"
          value={country}
          onChange={(e) => setCountry(e.target.value as Country)}
          className="rounded-lg border border-balcony-border bg-balcony-card px-4 py-3 text-white outline-none focus:border-balcony-yellow"
        >
          <option value="IN">India</option>
          <option value="US">USA</option>
          <option value="OTHER">Other</option>
        </select>
      </div>

      <label className="flex items-start gap-3 text-sm text-white/80">
        <input
          type="checkbox"
          checked={wantsBeta}
          onChange={(e) => setWantsBeta(e.target.checked)}
          className="mt-1 h-4 w-4 accent-balcony-red"
        />
        I&apos;d love to become an Android beta tester!
      </label>

      <label className="flex items-start gap-3 text-sm text-white/80">
        <input
          type="checkbox"
          checked={marketingConsent}
          onChange={(e) => setMarketingConsent(e.target.checked)}
          className="mt-1 h-4 w-4 accent-balcony-red"
        />
        Send me Balcony news and promotional offers.
      </label>

      {state.status === "error" && (
        <p role="alert" className="text-sm font-medium text-balcony-yellow">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="glow-pulse mt-2 rounded-xl bg-balcony-red px-6 py-4 text-center text-lg font-extrabold uppercase tracking-wide text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Joining..." : "Join The Waitlist \u{1F3AC}"}
      </button>

      <p className="text-center text-sm font-medium text-white/70">
        We&apos;ll email you when Balcony is ready!
      </p>

      <p className="text-center text-xs leading-relaxed text-white/50">
        Joining the waitlist does not guarantee bonus points. Promotional rewards are limited to
        the first 100 verified eligible users across both platforms, subject to campaign terms.
      </p>

      <p className="text-center text-xs text-white/50">
        <Link href="/privacy" className="underline hover:text-white">
          Privacy Policy
        </Link>{" "}
        &middot;{" "}
        <Link href="/terms" className="underline hover:text-white">
          Early Bird Offer Terms
        </Link>
      </p>
    </form>
  );
}

function ConfirmationCard({ alreadyRegistered }: { alreadyRegistered: boolean }) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-balcony-border bg-balcony-card p-6 text-center">
      <div className="text-4xl">{"\u{1F389}"}</div>
      <h3 className="text-2xl font-extrabold text-white">You&apos;re On The List!</h3>
      {alreadyRegistered ? (
        <p className="text-white/80">
          Looks like this email is already on our Android waitlist — you&apos;re all set.
        </p>
      ) : (
        <p className="text-white/80">Your Balcony seat is reserved on our Android waitlist!</p>
      )}
      <p className="text-white/80">
        We&apos;ll notify you when Android early access becomes available.
      </p>
      <p className="text-white/80">
        If selected as a beta tester, you&apos;ll receive instructions to join through Google Play.
      </p>
      <p className="font-semibold text-balcony-yellow">
        1,500 Early Bird bonus points may be available to eligible users, subject to campaign
        limits and terms.
      </p>
      <p className="text-xs text-white/50">
        <Link href="/privacy" className="underline hover:text-white">
          Privacy Policy
        </Link>{" "}
        &middot;{" "}
        <Link href="/terms" className="underline hover:text-white">
          Early Bird Offer Terms
        </Link>
      </p>
    </div>
  );
}
