import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sparkle } from "@/components/brand/sparkle";
import { Reveal } from "@/components/brand/reveal";

const SERVICES: readonly {
  title: string;
  description: string;
  bullets: readonly string[];
  image: string;
  cta: string;
  href: string;
}[] = [
  {
    title: "Custom cakes",
    description:
      "Tiered cakes, sheet cakes, and sculpted designs — flavours and finishes tailored to your brief.",
    bullets: [
      "Sketch & flavour consult",
      "Dietary notes on request",
      "Lead times per How to order",
    ],
    image:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80",
    cta: "Order now",
    href: "/shop",
  },
  {
    title: "Events & parties",
    description:
      "Dessert tables, cupcake towers, and branded bakes for launches, weddings, and kids’ parties.",
    bullets: [
      "Quantity planning",
      "Setup guidance",
      "Coordinated colour palettes",
    ],
    image:
      "https://images.unsplash.com/photo-1558636508-e0db3814bd1d?auto=format&fit=crop&w=900&q=80",
    cta: "Plan event",
    href: "/contact",
  },
  {
    title: "Special requests",
    description:
      "Logo cookies, macaron boxes, gift bundles, and last-minute add-ons — ask what you need.",
    bullets: [
      "Corporate gifting",
      "Custom toppers & cards",
      "Rush fees may apply",
    ],
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80",
    cta: "Special order",
    href: "/contact",
  },
];

const STEPS: readonly { step: string; title: string; body: string }[] = [
  {
    step: "1",
    title: "Brief",
    body: "Date, servings, flavours, and inspiration photos.",
  },
  {
    step: "2",
    title: "Quote",
    body: "We confirm price, pickup window, and payment terms.",
  },
  {
    step: "3",
    title: "Bake",
    body: "Your order is baked and decorated to match.",
  },
  {
    step: "4",
    title: "Pickup",
    body: "Collection time confirmed after payment — see How to order.",
  },
];

export default function ServicesPage(): React.ReactNode {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <header className="max-w-2xl">
        <p className="eyebrow">What we bake</p>
        <h1 className="mt-3 font-heading text-display-lg font-semibold text-bb-ink">
          Our services
        </h1>
        <p className="mt-4 text-lede text-muted-foreground">
          Cakes, parties, and bespoke bakes — made to match your celebration.
        </p>
      </header>

      <div className="mt-14 grid gap-16 lg:gap-24">
        {SERVICES.map((service, index) => (
          <Reveal
            key={service.title}
            className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14"
          >
            <div
              className={`relative aspect-[4/3] overflow-hidden rounded-lg ${
                index % 2 === 1 ? "lg:order-2" : "lg:order-1"
              }`}
            >
              <Image
                src={service.image}
                alt=""
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
            <div
              className={index % 2 === 1 ? "lg:order-1" : "lg:order-2"}
            >
              <h2 className="font-heading text-display-md font-semibold text-bb-ink">
                {service.title}
              </h2>
              <p className="mt-3 text-muted-foreground">
                {service.description}
              </p>
              <ul className="mt-6 space-y-2 text-sm text-bb-ink">
                {service.bullets.map((b) => (
                  <li key={b} className="flex items-center gap-2.5">
                    <Sparkle className="h-3 w-3 shrink-0 text-bb-hot" />
                    {b}
                  </li>
                ))}
              </ul>
              <Button asChild className="mt-8">
                <Link href={service.href}>{service.cta}</Link>
              </Button>
            </div>
          </Reveal>
        ))}
      </div>

      <section className="mt-24 flex flex-col items-start gap-6 rounded-lg bg-bb-ink px-6 py-12 text-bb-cream md:flex-row md:items-center md:justify-between md:px-12">
        <h2 className="font-heading text-display-md font-semibold">
          Big celebration coming up?
        </h2>
        <Button
          asChild
          variant="brand"
          size="lg"
          className="focus-visible:ring-bb-cream focus-visible:ring-offset-bb-ink"
        >
          <Link href="/contact">Plan with us</Link>
        </Button>
      </section>

      <section className="mt-24">
        <h2 className="font-heading text-display-md font-semibold text-bb-ink">
          How we work
        </h2>
        <Reveal className="mt-10 grid gap-8 border-t-2 border-bb-ink pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <div key={s.step}>
              <p className="font-heading text-display-md font-semibold text-bb-ink-pink">
                {s.step.padStart(2, "0")}
              </p>
              <h3 className="mt-3 font-heading text-lg font-semibold text-bb-ink">
                {s.title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
            </div>
          ))}
        </Reveal>
      </section>
    </div>
  );
}
