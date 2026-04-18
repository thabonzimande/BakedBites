import { Star } from "lucide-react";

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
  return (
    <section className="border-t border-border/50 bg-soft-buttercream/60 py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-center font-heading text-4xl text-deep-chocolate md:text-5xl">
          Sweet words
        </h2>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {REVIEWS.map((review) => (
            <div
              key={review.name}
              className="card-3d rounded-2xl border border-border/60 bg-white p-6 shadow-sm"
            >
              <div className="flex gap-0.5 text-caramel-gold" aria-hidden>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="mt-4 font-body text-sm leading-relaxed text-deep-chocolate/90">
                &ldquo;{review.text}&rdquo;
              </p>
              <p className="mt-4 font-medium text-caramel-gold">{review.name}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
