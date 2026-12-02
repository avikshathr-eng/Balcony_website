import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { SignupForm } from "@/components/SignupForm";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-14 px-5 pb-16 pt-10 sm:max-w-lg">
      <header className="flex flex-col items-center gap-4 text-center">
        <Image
          src="/balcony-icon.png"
          alt="Balcony app icon"
          width={72}
          height={72}
          className="rounded-2xl shadow-[0_0_30px_rgba(228,22,44,0.4)]"
          priority
        />
        <span className="rounded-full border border-balcony-yellow/40 bg-balcony-yellow/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-balcony-yellow">
          Coming soon to Android
        </span>
      </header>

      <Reveal className="flex flex-col items-center gap-4 text-center">
        <h1 className="text-3xl font-black uppercase leading-tight text-white sm:text-4xl">
          {"\u{1F3AC}"} Android Fans, Your Balcony Seat Is Almost Ready!
        </h1>
        <p className="text-balance text-base text-white/80">
          Love predicting movies? Balcony is coming to Android! Join our waitlist and be among
          the first to know when the app is ready.
        </p>
        <p className="text-balance text-base font-semibold text-balcony-yellow">
          Join the Balcony Android waitlist today and unlock 100 Welcome Points when you
          download the app and activate your account.
        </p>
      </Reveal>

      <Reveal>
        <section className="flex flex-col gap-5 rounded-2xl border border-balcony-red/30 bg-balcony-card p-6">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{"\u{1F381}"}</span>
            <h2 className="text-sm font-extrabold uppercase tracking-widest text-balcony-red">
              Early Bird Offer &mdash; 1,500 Bonus Points!
            </h2>
          </div>
          <p className="text-sm text-white/80">
            The first 100 eligible Balcony users across iOS and Android can receive{" "}
            <strong className="text-balcony-yellow">1,500 bonus points</strong>, with planned
            redemption for <strong className="text-white">₹500 BookMyShow credits or one movie
            ticket</strong>.
          </p>

          <div className="flex flex-col gap-3 border-t border-balcony-border pt-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-white/60">
              How It Works
            </h3>
            <ol className="flex flex-col gap-3 text-sm text-white/80">
              <li>
                <strong className="text-white">1. Join the waitlist</strong>
                <br />
                Sign up with your Google Play email address.
              </li>
              <li>
                <strong className="text-white">2. Get notified</strong>
                <br />
                We&apos;ll email you when Balcony is available for you to download.
              </li>
              <li>
                <strong className="text-white">3. Download, predict &amp; earn</strong>
                <br />
                Start making movie predictions, collecting points, and climbing the leaderboard!
              </li>
              <li>
                <strong className="text-white">4. Claim your reward</strong>
                <br />
                Once you receive 1,500 eligible points, email{" "}
                <a href="mailto:support.balconyapp@gmail.com" className="underline">
                  support.balconyapp@gmail.com
                </a>{" "}
                for redemption instructions.
              </li>
            </ol>
          </div>

          <p className="text-xs italic text-white/50">
            Offer limited to the first 100 eligible users across iOS and Android. India only.
            Waitlist signup does not guarantee points or a reward. Eligibility and campaign terms
            apply.
          </p>
        </section>
      </Reveal>

      <Reveal>
        <section className="flex flex-col gap-3 rounded-2xl border border-balcony-border bg-balcony-card p-6">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{"\u{1F680}"}</span>
            <h2 className="text-sm font-extrabold uppercase tracking-widest text-white">
              Want Early Access?
            </h2>
          </div>
          <p className="text-sm text-white/80">
            Interested in trying Balcony before the official Android launch?
          </p>
          <p className="text-sm text-white/80">
            Select the beta tester option when signing up. Selected users will receive an
            invitation through Google Play.
          </p>
        </section>
      </Reveal>

      <Reveal>
        <section className="flex flex-col gap-6 rounded-2xl border border-balcony-border bg-balcony-card p-6">
          <h2 className="text-center text-xl font-extrabold uppercase text-white">
            {"\u{1F39F}\u{FE0F}"} Join the Android Waitlist
          </h2>
          <SignupForm />
        </section>
      </Reveal>

      <footer className="flex flex-col items-center gap-2 text-center text-xs text-white/40">
        <div className="flex gap-4">
          <Link href="/privacy" className="underline hover:text-white/70">
            Privacy
          </Link>
          <Link href="/terms" className="underline hover:text-white/70">
            Early Bird Terms
          </Link>
        </div>
        <p>&copy; 2026 Balcony. All rights reserved.</p>
      </footer>
    </main>
  );
}
