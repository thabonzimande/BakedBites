import type { Metadata } from "next";
import { Fraunces, Figtree } from "next/font/google";
import { AppProviders } from "@/components/app-providers";
import { SiteShell } from "@/components/site-shell";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import "lenis/dist/lenis.css";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
  variable: "--font-fraunces",
});

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
});

const siteTitle = "Baked Bites | Custom cakes & sweet treats";
const siteDescription =
  "Baked Bites — custom cakes, cupcakes, and treats for every celebration. South Africa.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://baked-bites.vercel.app"),
  title: siteTitle,
  description: siteDescription,
  openGraph: {
    type: "website",
    siteName: "Baked Bites",
    title: siteTitle,
    description: siteDescription,
    url: "/",
    locale: "en_ZA",
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}): React.ReactNode {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${figtree.variable}`}
    >
      <body className="min-h-screen antialiased">
        <AppProviders>
          <SmoothScroll>
            <SiteShell>{children}</SiteShell>
          </SmoothScroll>
        </AppProviders>
      </body>
    </html>
  );
}
