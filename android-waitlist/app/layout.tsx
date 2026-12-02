import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "Balcony is Coming to Android | Join the Waitlist",
  description:
    "Balcony, the prediction game for Indian cinema, is coming to Android. Join the early access waitlist and get a chance at the Early Bird 1,500 bonus points offer.",
  icons: {
    icon: "/favicon.png",
    apple: "/balcony-icon.png",
  },
  openGraph: {
    title: "Balcony is Coming to Android | Join the Waitlist",
    description:
      "Join the Android early access waitlist for Balcony, the prediction game for Indian cinema.",
    images: ["/balcony-icon.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <div className="cinematic-backdrop" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
