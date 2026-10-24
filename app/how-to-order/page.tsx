import type { ReactNode } from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const POLICIES: readonly { id: string; content: ReactNode }[] = [
  {
    id: "1",
    content: (
      <>
        ORDER IS SECURED WITH PAYMENT.{" "}
        <strong className="text-bb-ink-pink">50% NONREFUNDABLE DEPOSIT</strong>{" "}
        AVAILABLE FOR ORDERS{" "}
        <strong className="text-bb-ink-pink">OVER R400.</strong> PAYMENT{" "}
        <strong className="text-bb-ink-pink">UPFRONT</strong> FOR ORDERS{" "}
        <strong className="text-bb-ink-pink">BELOW R400</strong>
      </>
    ),
  },
  {
    id: "2",
    content: (
      <>
        <strong className="text-bb-ink-pink">NO</strong> CASH, ATM DEPOSIT OR
        CASH SEND ACCEPTED.{" "}
        <strong className="text-bb-ink-pink">ONLY EFT</strong>
      </>
    ),
  },
  {
    id: "3",
    content: (
      <>
        PLEASE ALLOW AT LEAST{" "}
        <strong className="text-bb-ink-pink">5–7 WORKING DAYS</strong> FROM
        PICK UP DAY FOR CUSTOMISED ORDERS.
      </>
    ),
  },
  {
    id: "4",
    content: (
      <>
        TURN AROUND TIME FOR QUOTES CAN BE UP TO{" "}
        <strong className="text-bb-ink-pink">3 DAYS.</strong> PLEASE AVOID LAST
        MINUTE ORDERS.
      </>
    ),
  },
  {
    id: "5",
    content: (
      <>
        <strong className="text-bb-ink-pink">LATE FEE</strong> WILL BE CHARGED
        FOR CUSTOMISED ORDERS PLACED LESS THAN{" "}
        <strong className="text-bb-ink-pink">48HRS</strong> BEFORE PICK UP
      </>
    ),
  },
  {
    id: "6",
    content: (
      <>
        <strong className="text-bb-ink-pink">NO</strong> DELIVERY AVAILABLE. A
        BOLT/UBER MAY BE REQUESTED AT THE CUSTOMERS{" "}
        <strong className="text-bb-ink-pink">OWN RISK</strong>
      </>
    ),
  },
  {
    id: "7",
    content: (
      <>
        <strong className="text-bb-ink-pink">PICK UP</strong> LOCATION WILL BE
        CONFIRMED AFTER PAYMENT HAS BEEN MADE
      </>
    ),
  },
  {
    id: "8",
    content: (
      <>
        PICK UP(S) ARE AVAILABLE FROM{" "}
        <strong className="text-bb-ink-pink">15:30 ON WEEKDAYS</strong> AND{" "}
        <strong className="text-bb-ink-pink">9AM ON WEEKENDS</strong> UNLESS
        ALTERNATIVE ARRANGEMENTS HAVE BEEN MADE
      </>
    ),
  },
];

export default function HowToOrderPage(): React.ReactNode {
  return (
    <div>
      <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
        <header>
          <p className="eyebrow">How to order</p>
          <h1 className="mt-3 font-heading text-display-lg font-semibold text-bb-ink">
            Please note
          </h1>
          <p className="mt-4 text-sm text-muted-foreground">
            Ordering policies for{" "}
            <span className="font-semibold text-bb-ink">Baked Bites</span>
            . Questions?{" "}
            <Link
              href="/contact"
              className="focus-ring rounded-sm font-semibold text-bb-ink-pink underline"
            >
              Contact us
            </Link>{" "}
            or WhatsApp below.
          </p>
        </header>

        <ol className="mt-12 divide-y divide-border border-y border-border text-sm font-medium uppercase leading-relaxed tracking-wide text-bb-ink md:text-base">
          {POLICIES.map((policy, index) => (
            <li key={policy.id} className="flex gap-5 py-5">
              <span className="w-8 shrink-0 font-heading text-2xl font-semibold normal-case leading-none tracking-normal text-bb-ink-pink">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{policy.content}</span>
            </li>
          ))}
        </ol>

        <div className="mt-12 flex flex-col items-start gap-4 rounded-lg border-2 border-bb-ink bg-card p-8 shadow-hard-berry sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <MessageCircle className="h-8 w-8 shrink-0 text-bb-ink-pink" aria-hidden />
            <p className="text-sm text-muted-foreground">
              Prefer WhatsApp? Update the link below with Yolonda&apos;s number.
            </p>
          </div>
          <Button asChild>
            <a
              href="https://wa.me/27000000000"
              target="_blank"
              rel="noopener noreferrer"
            >
              Open WhatsApp
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}
