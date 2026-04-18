import Link from "next/link";
import { Button } from "@/components/ui/button";

export function HomeBottomCta(): React.ReactNode {
  return (
    <section className="relative overflow-hidden border-t border-border/60 bg-primary/30 py-16">
      <div className="mx-auto max-w-3xl px-4 text-center">
        <h2 className="font-heading text-3xl text-deep-chocolate md:text-4xl">
          Ready for something delicious?
        </h2>
        <p className="mt-4 font-serif text-muted-foreground">
          Browse the shop or tell us about your dream cake.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button
            asChild
            className="btn-3d rounded-full bg-caramel-gold px-8 text-white hover:bg-caramel-gold/90"
          >
            <Link href="/shop">Browse the shop</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="rounded-full border-caramel-gold/40 bg-white px-8 text-deep-chocolate hover:bg-soft-buttercream"
          >
            <Link href="/contact">Get in touch</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
