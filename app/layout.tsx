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

export const metadata: Metadata = {
  title: "Baked Bites | Custom cakes & sweet treats",
  description:
    "Baked Bites — custom cakes, cupcakes, and treats for every celebration. South Africa.",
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
