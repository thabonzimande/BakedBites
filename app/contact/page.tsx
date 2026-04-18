import { Instagram, Facebook, Phone, Mail, MapPin, Clock } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { TikTokIcon } from "@/components/icons/tiktok-icon";
import { FACEBOOK_URL, INSTAGRAM_URL, TIKTOK_URL } from "@/lib/social-links";

export default function ContactPage(): React.ReactNode {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <header className="text-center">
        <h1 className="font-heading text-4xl text-deep-chocolate md:text-5xl">
          Get in touch
        </h1>
        <p className="mt-4 font-serif text-lg text-muted-foreground">
          Tell us about your date, flavours, and theme — we&apos;ll come back
          with a quote.
        </p>
      </header>

      <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-16">
        <ContactForm />

        <div className="space-y-8 font-body">
          <div>
            <h2 className="font-serif text-xl text-deep-chocolate">Contact</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-caramel-gold" />
                <span>+27 (0) 00 000 0000</span>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-caramel-gold" />
                <a
                  href="mailto:hello@bakedbites.example"
                  className="text-caramel-gold hover:underline"
                >
                  hello@bakedbites.example
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-caramel-gold" />
                <span>Pickup location confirmed after payment — see How to order.</span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-caramel-gold" />
                <span>
                  Mon–Fri 9:00–17:00
                  <br />
                  Sat 9:00–16:00 · Sun closed
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-serif text-xl text-deep-chocolate">Follow us</h2>
            <div className="mt-3 flex gap-3">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-primary/50 p-3 text-caramel-gold hover:bg-primary"
                aria-label="Instagram"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href={TIKTOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-primary/50 p-3 text-caramel-gold hover:bg-primary"
                aria-label="TikTok"
              >
                <TikTokIcon className="h-5 w-5" />
              </a>
              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-primary/50 p-3 text-caramel-gold hover:bg-primary"
                aria-label="Facebook"
              >
                <Facebook className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-border/60 bg-soft-buttercream/60 p-6">
            <h2 className="font-heading text-2xl text-deep-chocolate">Pickup</h2>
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
