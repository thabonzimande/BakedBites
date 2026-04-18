"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast";

export function ContactForm(): React.ReactNode {
  const { showToast } = useToast();
  const [pending, setPending] = useState<boolean>(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    setPending(true);
    const form = e.currentTarget;
    window.setTimeout(() => {
      setPending(false);
      form.reset();
      showToast("Thank you — we’ll be in touch soon.", "success");
    }, 400);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="card-3d space-y-4 rounded-2xl border border-border/60 bg-white p-6 md:p-8"
    >
      <div>
        <label htmlFor="name" className="text-sm font-medium text-deep-chocolate">
          Your name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          className="input-3d mt-1 w-full rounded-lg border border-border bg-vanilla-white px-3 py-2.5 font-body text-sm outline-none focus:border-caramel-gold"
        />
      </div>
      <div>
        <label htmlFor="email" className="text-sm font-medium text-deep-chocolate">
          Your email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="input-3d mt-1 w-full rounded-lg border border-border bg-vanilla-white px-3 py-2.5 font-body text-sm outline-none focus:border-caramel-gold"
        />
      </div>
      <div>
        <label htmlFor="phone" className="text-sm font-medium text-deep-chocolate">
          Your phone
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          className="input-3d mt-1 w-full rounded-lg border border-border bg-vanilla-white px-3 py-2.5 font-body text-sm outline-none focus:border-caramel-gold"
        />
      </div>
      <div>
        <label
          htmlFor="message"
          className="text-sm font-medium text-deep-chocolate"
        >
          Tell us about your floral needs
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          className="input-3d mt-1 w-full resize-y rounded-lg border border-border bg-vanilla-white px-3 py-2.5 font-body text-sm outline-none focus:border-caramel-gold"
        />
      </div>
      <Button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-caramel-gold text-white hover:bg-caramel-gold/90 md:w-auto md:px-10"
      >
        {pending ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
