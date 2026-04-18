import type { ReactNode } from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";

const POLICIES: readonly { id: string; content: ReactNode }[] = [
  {
    id: "1",
    content: (
      <>
        ORDER IS SECURED WITH PAYMENT.{" "}
        <strong className="text-caramel-gold">50% NONREFUNDABLE DEPOSIT</strong>{" "}
        AVAILABLE FOR ORDERS{" "}
        <strong className="text-caramel-gold">OVER R400.</strong> PAYMENT{" "}
        <strong className="text-caramel-gold">UPFRONT</strong> FOR ORDERS{" "}
        <strong className="text-caramel-gold">BELOW R400</strong>
      </>
    ),
  },
  {
    id: "2",
    content: (
      <>
        <strong className="text-caramel-gold">NO</strong> CASH, ATM DEPOSIT OR
        CASH SEND ACCEPTED.{" "}
        <strong className="text-caramel-gold">ONLY EFT</strong>
      </>
    ),
  },
  {
    id: "3",
    content: (
      <>
        PLEASE ALLOW AT LEAST{" "}
        <strong className="text-caramel-gold">5–7 WORKING DAYS</strong> FROM
        PICK UP DAY FOR CUSTOMISED ORDERS.
      </>
    ),
  },
  {
    id: "4",
    content: (
      <>
        TURN AROUND TIME FOR QUOTES CAN BE UP TO{" "}
        <strong className="text-caramel-gold">3 DAYS.</strong> PLEASE AVOID LAST
        MINUTE ORDERS.
      </>
    ),
  },
  {
    id: "5",
    content: (
      <>
        <strong className="text-caramel-gold">LATE FEE</strong> WILL BE CHARGED
        FOR CUSTOMISED ORDERS PLACED LESS THAN{" "}
        <strong className="text-caramel-gold">48HRS</strong> BEFORE PICK UP
      </>
    ),
  },
  {
    id: "6",
    content: (
      <>
        <strong className="text-caramel-gold">NO</strong> DELIVERY AVAILABLE. A
        BOLT/UBER MAY BE REQUESTED AT THE CUSTOMERS{" "}
        <strong className="text-caramel-gold">OWN RISK</strong>
      </>
    ),
  },
  {
    id: "7",
    content: (
      <>
        <strong className="text-caramel-gold">PICK UP</strong> LOCATION WILL BE
        CONFIRMED AFTER PAYMENT HAS BEEN MADE
      </>
    ),
  },
  {
    id: "8",
    content: (
      <>
        PICK UP(S) ARE AVAILABLE FROM{" "}
        <strong className="text-caramel-gold">15:30 ON WEEKDAYS</strong> AND{" "}
        <strong className="text-caramel-gold">9AM ON WEEKENDS</strong> UNLESS
        ALTERNATIVE ARRANGEMENTS HAVE BEEN MADE
      </>
    ),
  },
];

export default function HowToOrderPage(): React.ReactNode {
  return (
    <div className="order-policy-wave">
      <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
        <header className="text-center">
          <h1 className="font-heading text-4xl text-deep-chocolate md:text-5xl">
            Please note
          </h1>
          <p className="mt-4 font-body text-sm text-muted-foreground">
            Ordering policies for{" "}
            <span className="font-heading text-lg text-deep-chocolate">
              Baked Bites
            </span>
            . Questions?{" "}
            <Link href="/contact" className="text-caramel-gold underline">
              Contact us
            </Link>{" "}
            or WhatsApp below.
          </p>
        </header>

        <ol className="mt-12 space-y-6 font-body text-sm font-medium uppercase leading-relaxed tracking-wide text-deep-chocolate/90 md:text-base">
          {POLICIES.map((policy, index) => (
            <li
              key={policy.id}
              className="flex gap-4 rounded-2xl border border-border/60 bg-white/90 p-5 shadow-sm"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-caramel-gold font-heading text-lg text-white">
                {index + 1}
              </span>
              <span>{policy.content}</span>
            </li>
          ))}
        </ol>

        <div className="mt-12 flex flex-col items-center gap-4 rounded-2xl border border-border/60 bg-white/95 p-8 text-center">
          <MessageCircle className="h-10 w-10 text-green-600" aria-hidden />
          <p className="font-body text-sm text-muted-foreground">
            Prefer WhatsApp? Update the link below with Yolonda&apos;s number.
          </p>
          <a
            href="https://wa.me/27000000000"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-green-600 px-8 py-3 font-medium text-white hover:bg-green-700"
          >
            Open WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
