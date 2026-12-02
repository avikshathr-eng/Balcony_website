import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | Balcony Android Waitlist",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-5 py-12 text-white/85">
      <Link href="/" className="text-sm text-balcony-yellow underline">
        &larr; Back to the waitlist
      </Link>
      <h1 className="text-2xl font-extrabold text-white">Android Waitlist Privacy Policy</h1>
      <p className="text-sm text-white/50">Last updated: November 2026</p>

      <p>
        This page explains what we collect on this Android early-access waitlist site, why we
        collect it, and how you can have it removed. It covers this waitlist only — it is not the
        privacy policy for the Balcony app itself.
      </p>

      <h2 className="text-lg font-bold text-white">What we collect</h2>
      <ul className="list-disc space-y-2 pl-5">
        <li>Your name</li>
        <li>Your Google Play email address</li>
        <li>Your country (India, USA, or Other)</li>
        <li>Whether you&apos;d like to be considered as a beta tester</li>
        <li>Whether you consent to marketing and launch emails, and when you gave that consent</li>
        <li>The date and time you joined the waitlist</li>
      </ul>

      <h2 className="text-lg font-bold text-white">Why we collect it</h2>
      <p>
        We use this information to notify you when Android early access opens, to consider you
        for Google Play closed beta testing, to administer the Early Bird campaign, and — only if
        you opted in — to send you marketing and launch emails.
      </p>

      <h2 className="text-lg font-bold text-white">Where it&apos;s stored</h2>
      <p>
        Signups are stored in a dedicated database used only for this waitlist. It is isolated
        from Balcony&apos;s production app data. Access is restricted to the Balcony team; there
        is no public or user-facing way to read other people&apos;s signup records.
      </p>

      <h2 className="text-lg font-bold text-white">Who we share it with</h2>
      <p>
        We don&apos;t sell or share your information with third parties for advertising. It is
        processed by our infrastructure providers (Supabase for storage, Vercel for hosting)
        solely to operate this waitlist. If you&apos;re selected as a beta tester, your Google
        Play email is used to send you the official Google Play testing invitation.
      </p>

      <h2 className="text-lg font-bold text-white">How long we keep it</h2>
      <p>
        We keep your signup until Android launch wraps up and any related campaign obligations
        are complete, or until you ask us to delete it, whichever comes first.
      </p>

      <h2 className="text-lg font-bold text-white">Your right to deletion</h2>
      <p>
        You can ask us to delete your waitlist record at any time by emailing{" "}
        <a href="mailto:support.balconyapp@gmail.com" className="underline">
          support.balconyapp@gmail.com
        </a>{" "}
        from the email address you signed up with. We&apos;ll confirm once it&apos;s removed.
      </p>

      <h2 className="text-lg font-bold text-white">Children</h2>
      <p>This waitlist is not directed at children, and we don&apos;t knowingly collect data from children under 13.</p>

      <h2 className="text-lg font-bold text-white">Contact</h2>
      <p>
        Questions about this policy? Email{" "}
        <a href="mailto:support.balconyapp@gmail.com" className="underline">
          support.balconyapp@gmail.com
        </a>
        .
      </p>
    </main>
  );
}
