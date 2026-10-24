import Image from "next/image";
import { Sparkle } from "@/components/brand/sparkle";
import { Reveal } from "@/components/brand/reveal";
import { VelocitySkew } from "@/components/motion/velocity-skew";

const REVIEWS: readonly { name: string; text: string }[] = [
  {
    name: "Nomsa T.",
    text: "The birthday cake was exactly what we pictured — moist, beautiful, and on time!",
  },
  {
    name: "Dean P.",
    text: "Professional from quote to pickup. Our corporate event cupcakes were a hit.",
  },
  {
    name: "Chloe R.",
    text: "They took my messy Pinterest board and turned it into the cutest drip cake.",
  },
  {
    name: "Sipho M.",
    text: "Generous portions, fair pricing, and the ganache was incredible.",
  },
];

export function TestimonialsSection(): React.ReactNode {
  const [featured, ...rest] = REVIEWS;

  return (
    <section className="overflow-x-clip border-t border-border bg-muted py-16 md:py-24">
      <Reveal className="mx-auto grid max-w-6xl gap-12 px-4 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-7">
          <h2 className="eyebrow">Sweet words</h2>
          <div className="mt-8 flex items-start gap-6">
            <div className="relative hidden h-28 w-28 shrink-0 sm:block md:h-36 md:w-36">
              <Image
                src="/baked-bites/client1.jpg"
                alt="A Baked Bites customer with her flower cake"
                fill
                className="rounded-full border-4 border-bb-cream object-cover object-top"
                sizes="144px"
              />
              <Sparkle className="absolute -right-1 -top-1 h-6 w-6 text-bb-hot" />
            </div>
            <figure>
              <VelocitySkew strength={0.55} className="">
                <blockquote className="font-heading text-display-md font-medium text-bb-ink">
                  &ldquo;{featured.text}&rdquo;
                </blockquote>
              </VelocitySkew>
              <figcaption className="mt-5 text-sm font-semibold text-bb-ink-pink">
                {featured.name}
              </figcaption>
            </figure>
          </div>
        </div>
        <ul className="flex flex-col gap-8 md:col-span-5 md:mt-20 md:border-l md:border-border md:pl-10">
          {rest.map((review) => (
            <li key={review.name}>
              <figure>
                <blockquote className="text-base leading-relaxed text-bb-ink">
                  &ldquo;{review.text}&rdquo;
                </blockquote>
                <figcaption className="mt-2 text-sm font-semibold text-bb-ink-pink">
                  {review.name}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
