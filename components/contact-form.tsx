"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast";
import { submitContactAction } from "@/app/actions/submit-contact";

function fieldValue(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === "string" ? value : "";
}

export function ContactForm(): React.ReactNode {
  const { showToast } = useToast();
  const [pending, setPending] = useState<boolean>(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setPending(true);
    const form = e.currentTarget;
    const data = new FormData(form);
    const result = await submitContactAction({
      name: fieldValue(data, "name"),
      email: fieldValue(data, "email"),
      phone: fieldValue(data, "phone"),
      message: fieldValue(data, "message"),
    });
    setPending(false);
    if (!result.success) {
      showToast("We couldn’t send your message. Please try again, or WhatsApp us on 060 246 0012.", "error");
      return;
    }
    form.reset();
    showToast("Thank you — we’ll be in touch soon.", "success");
  }

  return (
    <form
      onSubmit={(e) => {
        void handleSubmit(e);
      }}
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
