import Image from "next/image";
import Link from "next/link";

const STORY_IMAGE = "/baked-bites/bg.jpg";

export default function AboutPage(): React.ReactNode {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
      <header className="text-center">
        <h1 className="font-heading text-4xl text-deep-chocolate md:text-5xl">
          About Baked Bites
        </h1>
        <p className="mt-4 font-serif text-lg text-muted-foreground">
          Where butter, sugar, and a little magic come together.
        </p>
      </header>

      <div className="relative mt-12 overflow-hidden rounded-2xl">
        <div className="relative aspect-[21/9] min-h-[220px] w-full">
          <Image
            src={STORY_IMAGE}
            alt="Baked Bites"
            fill
            className="object-cover"
            sizes="(max-width: 1152px) 100vw, 1152px"
            priority
          />
        </div>
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/55 to-transparent p-6 md:p-8">
          <p className="mx-auto max-w-2xl text-center font-serif text-sm italic text-white md:text-base">
            &ldquo;Stressed spelled backwards is desserts.&rdquo;
          </p>
        </div>
      </div>

      <section className="mt-16">
        <h2 className="text-center font-heading text-3xl text-deep-chocolate">
          Our story
        </h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="card-3d rounded-2xl border border-border/60 bg-white p-6">
            <h3 className="font-serif text-xl text-caramel-gold">From the kitchen</h3>
            <p className="mt-3 font-body text-sm leading-relaxed text-muted-foreground">
              Baked Bites is built on family recipes, late-night mixing bowls, and
              the joy of seeing someone&apos;s face light up when the box opens.
            </p>
          </div>
          <div className="card-3d rounded-2xl border border-border/60 bg-white p-6">
            <h3 className="font-serif text-xl text-caramel-gold">Made for your moment</h3>
            <p className="mt-3 font-body text-sm leading-relaxed text-muted-foreground">
              From smash cakes to corporate branded cupcakes — we design around
              your brief, your colours, and your deadline.
            </p>
          </div>
          <div className="card-3d rounded-2xl border border-border/60 bg-white p-6">
            <h3 className="font-serif text-xl text-caramel-gold">South Africa</h3>
            <p className="mt-3 font-body text-sm leading-relaxed text-muted-foreground">
              Based locally with pickup slots that fit real life — see{" "}
              <Link
                href="/how-to-order"
                className="font-medium text-caramel-gold underline"
              >
                How to order
              </Link>{" "}
              for timing and payment details.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-20 rounded-2xl bg-primary/35 px-6 py-12 text-center md:px-12">
        <h2 className="font-heading text-3xl text-deep-chocolate">Our mission</h2>
        <p className="mx-auto mt-4 max-w-2xl font-serif text-lg text-muted-foreground">
          To make celebrations sweeter — one cake, one dozen cupcakes, one
          carefully piped rose at a time.
        </p>
      </section>
    </div>
  );
}
