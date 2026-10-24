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
      className="space-y-4 rounded-lg border-2 border-bb-ink bg-card p-6 shadow-hard-berry md:p-8"
    >
      <div>
        <label htmlFor="name" className="text-sm font-medium text-bb-ink">
          Your name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          className="field mt-1"
        />
      </div>
      <div>
        <label htmlFor="email" className="text-sm font-medium text-bb-ink">
          Your email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="field mt-1"
        />
      </div>
      <div>
        <label htmlFor="phone" className="text-sm font-medium text-bb-ink">
          Your phone
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          className="field mt-1"
        />
      </div>
      <div>
        <label
          htmlFor="message"
          className="text-sm font-medium text-bb-ink"
        >
          Tell us about your cake
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          className="field mt-1 resize-y"
        />
      </div>
      <Button
        type="submit"
        disabled={pending}
        className="w-full md:w-auto md:px-10"
      >
        {pending ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
