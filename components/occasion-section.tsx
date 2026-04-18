import { Cake, Heart, Gift, Briefcase, Baby, Sparkles } from "lucide-react";

const OCCASIONS: readonly { label: string; icon: typeof Cake }[] = [
  { label: "Birthdays", icon: Gift },
  { label: "Weddings", icon: Heart },
  { label: "Baby shower", icon: Baby },
  { label: "Corporate", icon: Briefcase },
  { label: "Just because", icon: Sparkles },
  { label: "Custom theme", icon: Cake },
];

export function OccasionSection(): React.ReactNode {
  return (
    <section className="border-y border-border/50 bg-vanilla-white/70 py-14">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-center font-serif text-sm font-semibold uppercase tracking-[0.2em] text-deep-chocolate">
          Pick a treat by occasion
        </h2>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {OCCASIONS.map((item) => {
            const Icon = item.icon;
            return (
              <span
                key={item.label}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2.5 text-sm font-medium text-deep-chocolate shadow-sm"
              >
                <Icon className="h-4 w-4 text-caramel-gold" aria-hidden />
                {item.label}
              </span>
            );
          })}
        </div>
      </div>
    </section>
  );
}
