import Image from "next/image";
import Link from "next/link";
import { Sparkle } from "@/components/brand/sparkle";
import { Reveal } from "@/components/brand/reveal";

const STORY_IMAGE = "/baked-bites/bg.jpg";

export default function AboutPage(): React.ReactNode {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <header className="max-w-2xl">
        <p className="eyebrow">Est. 2022</p>
        <h1 className="mt-3 font-heading text-display-lg font-semibold text-bb-ink">
          About Baked Bites
        </h1>
        <p className="mt-4 text-lede text-muted-foreground">
          Where butter, sugar, and a little magic come together.
        </p>
      </header>

      <figure className="mt-12">
        <div className="relative aspect-[21/9] min-h-[220px] w-full overflow-hidden rounded-lg">
          <Image
            src={STORY_IMAGE}
            alt="Baked Bites"
            fill
            className="object-cover"
            sizes="(max-width: 1152px) 100vw, 1152px"
            priority
          />
        </div>
        <figcaption className="mt-4 font-heading text-display-sm italic text-bb-ink md:text-right">
          &ldquo;Stressed spelled backwards is desserts.&rdquo;
        </figcaption>
      </figure>

      <section className="mt-20">
        <h2 className="font-heading text-display-md font-semibold text-bb-ink">
          Our story
        </h2>
        <Reveal className="mt-10 grid gap-10 md:grid-cols-3 md:gap-12">
          <div>
            <Sparkle className="h-4 w-4 text-bb-hot" />
            <h3 className="mt-3 font-heading text-xl font-semibold text-bb-ink">
              From the kitchen
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Baked Bites is built on family recipes, late-night mixing bowls, and
              the joy of seeing someone&apos;s face light up when the box opens.
            </p>
          </div>
          <div className="md:mt-12">
            <Sparkle className="h-4 w-4 text-bb-hot" />
            <h3 className="mt-3 font-heading text-xl font-semibold text-bb-ink">
              Made for your moment
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              From smash cakes to corporate branded cupcakes — we design around
              your brief, your colours, and your deadline.
            </p>
          </div>
          <div className="md:mt-24">
            <Sparkle className="h-4 w-4 text-bb-hot" />
            <h3 className="mt-3 font-heading text-xl font-semibold text-bb-ink">
              South Africa
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Based locally with pickup slots that fit real life — see{" "}
              <Link
                href="/how-to-order"
                className="focus-ring rounded-sm font-semibold text-bb-ink-pink underline"
              >
                How to order
              </Link>{" "}
              for timing and payment details.
            </p>
          </div>
        </Reveal>
      </section>

      <section className="mt-20 rounded-lg bg-muted px-6 py-12 md:px-12 md:py-16">
        <h2 className="eyebrow">Our mission</h2>
        <p className="mt-4 max-w-3xl font-heading text-display-md font-medium text-bb-ink">
          To make celebrations sweeter — one cake, one dozen cupcakes, one
          carefully piped rose at a time.
        </p>
      </section>
    </div>
  );
}
