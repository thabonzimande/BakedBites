import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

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
      <header className="text-center">
        <h1 className="font-heading text-4xl text-deep-chocolate md:text-5xl">
          Our services
        </h1>
        <p className="mt-4 font-serif text-lg text-muted-foreground">
          Cakes, parties, and bespoke bakes — made to match your celebration.
        </p>
      </header>

      <div className="mt-14 grid gap-12 lg:gap-16">
        {SERVICES.map((service, index) => (
          <div
            key={service.title}
            className="grid items-center gap-8 lg:grid-cols-2"
          >
            <div
              className={`relative aspect-[4/3] overflow-hidden rounded-2xl ${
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
              <h2 className="font-heading text-3xl text-deep-chocolate">
                {service.title}
              </h2>
              <p className="mt-3 font-body text-muted-foreground">
                {service.description}
              </p>
              <ul className="mt-6 space-y-2 font-body text-sm text-deep-chocolate/90">
                {service.bullets.map((b) => (
                  <li key={b} className="flex gap-2">
                    <span className="text-caramel-gold">✓</span>
                    {b}
                  </li>
                ))}
              </ul>
              <Button
                asChild
                className="mt-8 rounded-full bg-caramel-gold px-8 text-white hover:bg-caramel-gold/90"
              >
                <Link href={service.href}>{service.cta}</Link>
              </Button>
            </div>
          </div>
        ))}
      </div>

      <section className="relative mt-20 overflow-hidden rounded-2xl">
        <div className="relative aspect-[21/8] min-h-[180px] w-full">
          <Image
            src="https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=1600&q=80"
            alt=""
            fill
            className="object-cover"
            sizes="100vw"
          />
        </div>
        <div className="absolute inset-0 flex items-center justify-center bg-black/35 p-6">
          <div className="glassmorphic-card max-w-lg p-6 text-center">
            <h2 className="font-heading text-2xl text-deep-chocolate md:text-3xl">
              Big celebration coming up?
            </h2>
            <Button
              asChild
              className="mt-4 rounded-full bg-caramel-gold text-white hover:bg-caramel-gold/90"
            >
              <Link href="/contact">Plan with us</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mt-20 rounded-2xl bg-soft-buttercream/80 px-6 py-12 md:px-10">
        <h2 className="text-center font-heading text-3xl text-deep-chocolate">
          How we work
        </h2>
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <div key={s.step} className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-caramel-gold font-heading text-xl text-white">
                {s.step}
              </div>
              <h3 className="mt-4 font-serif text-lg text-deep-chocolate">
                {s.title}
              </h3>
              <p className="mt-2 font-body text-sm text-muted-foreground">
                {s.body}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
