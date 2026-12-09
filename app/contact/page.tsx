import { Instagram, Facebook, Phone, Mail, MapPin, Clock } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { TikTokIcon } from "@/components/icons/tiktok-icon";
import { FACEBOOK_URL, INSTAGRAM_URL, TIKTOK_URL } from "@/lib/social-links";

const SOCIAL_CLASS =
  "focus-ring inline-flex h-11 w-11 items-center justify-center rounded-full border border-input text-bb-ink hover:bg-muted";

export default function ContactPage(): React.ReactNode {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <header className="max-w-2xl">
        <p className="eyebrow">Custom orders</p>
        <h1 className="mt-3 font-heading text-display-lg font-semibold text-bb-ink">
          Get in touch
        </h1>
        <p className="mt-4 text-lede text-muted-foreground">
          Tell us about your date, flavours, and theme — we&apos;ll come back
          with a quote.
        </p>
      </header>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
        <ContactForm />

        <div className="space-y-10">
          <div>
            <h2 className="font-heading text-xl font-semibold text-bb-ink">Contact</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-bb-ink-pink" aria-hidden />
                <a
                  href="tel:+27602460012"
                  className="focus-ring rounded-sm font-semibold text-bb-ink-pink hover:underline"
                >
                  060 246 0012
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-bb-ink-pink" aria-hidden />
                <a
                  href="mailto:bakedbitesbb@gmail.com"
                  className="focus-ring rounded-sm font-semibold text-bb-ink-pink hover:underline"
                >
                  bakedbitesbb@gmail.com
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-bb-ink-pink" aria-hidden />
                <span>Pickup location confirmed after payment — see How to order.</span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-bb-ink-pink" aria-hidden />
                <span>
                  Mon–Fri 9:00–17:00
                  <br />
                  Sat 9:00–16:00 · Sun closed
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-heading text-xl font-semibold text-bb-ink">Follow us</h2>
            <div className="mt-3 flex gap-3">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={SOCIAL_CLASS}
                aria-label="Instagram"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href={TIKTOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={SOCIAL_CLASS}
                aria-label="TikTok"
              >
                <TikTokIcon className="h-5 w-5" />
              </a>
              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={SOCIAL_CLASS}
                aria-label="Facebook"
              >
                <Facebook className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div className="rounded-lg bg-muted p-6">
            <h2 className="font-heading text-display-sm font-semibold text-bb-ink">Pickup</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              No delivery by default — see ordering policies for pickup times and
              Bolt/Uber at your own risk.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
