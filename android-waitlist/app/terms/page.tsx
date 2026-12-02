import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Early Bird Offer Terms | Balcony Android Waitlist",
};

export default function TermsPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-5 py-12 text-white/85">
      <Link href="/" className="text-sm text-balcony-yellow underline">
        &larr; Back to the waitlist
      </Link>
      <h1 className="text-2xl font-extrabold text-white">Early Bird Offer Terms</h1>
      <p className="text-sm text-white/50">Last updated: November 2026</p>

      <h2 className="text-lg font-bold text-white">One shared campaign</h2>
      <p>
        The Early Bird offer is a single campaign shared across both the iOS and Android
        versions of Balcony. There is no separate pool of rewards for Android — iOS and Android
        users compete for the same, single maximum of <strong>100 eligible reward recipients</strong>,
        counted across both platforms combined.
      </p>

      <h2 className="text-lg font-bold text-white">What&apos;s on offer</h2>
      <p>
        Eligible users among the first 100 verified eligible users (across iOS and Android
        combined) may receive <strong>1,500 bonus points</strong> on their Balcony account.
      </p>
      <p>
        Planned redemption for these points is <strong>₹500 worth of BookMyShow credits or one
        movie ticket</strong>. Redemption is planned but not yet guaranteed, and may change before
        it becomes available.
      </p>

      <h2 className="text-lg font-bold text-white">Joining this waitlist does not guarantee anything</h2>
      <p>
        Signing up on this page reserves you a place on the Android waitlist only. It does{" "}
        <strong>not</strong>:
      </p>
      <ul className="list-disc space-y-2 pl-5">
        <li>guarantee that you will receive the 1,500 bonus points,</li>
        <li>reserve you one of the first 100 reward spots, or</li>
        <li>guarantee selection as a beta tester.</li>
      </ul>
      <p>
        Eligibility depends on factors including verification as a genuine Balcony user, timing
        relative to other eligible users across both platforms, and the campaign terms in effect
        at the time rewards are allocated.
      </p>

      <h2 className="text-lg font-bold text-white">Eligibility and availability</h2>
      <ul className="list-disc space-y-2 pl-5">
        <li>Promotional reward redemption is currently planned for India only.</li>
        <li>
          Only one 1,500-point Early Bird allocation is available per verified Balcony account,
          regardless of platform.
        </li>
        <li>
          Balcony may verify eligibility, adjust the mechanics of this campaign, or end it at any
          time before rewards are allocated.
        </li>
      </ul>

      <h2 className="text-lg font-bold text-white">Beta testing is separate</h2>
      <p>
        Joining this waitlist does not enroll you in Google Play beta testing. If selected,
        you&apos;ll separately receive an official Google Play closed-testing invitation, which
        you must accept through Google Play to participate. Selection is at Balcony&apos;s
        discretion and is limited.
      </p>

      <h2 className="text-lg font-bold text-white">Conditions apply</h2>
      <p>
        This page is a summary. Full conditions apply and may be updated as the campaign and the
        Android launch progress. See our{" "}
        <Link href="/privacy" className="underline">
          Privacy Policy
        </Link>{" "}
        for how your information is handled.
      </p>

      <h2 className="text-lg font-bold text-white">Contact</h2>
      <p>
        Questions about this offer? Email{" "}
        <a href="mailto:support.balconyapp@gmail.com" className="underline">
          support.balconyapp@gmail.com
        </a>
        .
      </p>
    </main>
  );
}
