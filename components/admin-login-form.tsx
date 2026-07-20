"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export default function AdminLoginForm(): React.ReactNode {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<boolean>(false);

  const unauthorized = searchParams.get("error") === "unauthorized";

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setPending(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) {
        throw new Error(authError.message);
      }
      const next = searchParams.get("next") ?? "/admin/orders";
      router.replace(next);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-2xl border border-border/60 bg-white/90 p-6 shadow-sm md:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-caramel-gold">
          Kitchen access
        </p>
        <h1 className="display-heading mt-2 text-[2rem]">Admin login</h1>
        {unauthorized && (
          <p className="mt-3 rounded-xl bg-pastel-peach/60 px-3 py-2 text-sm text-deep-chocolate">
            That account is not on the admin allowlist.
          </p>
        )}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="text-sm font-medium text-deep-chocolate">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-3d focus-ring mt-1 w-full rounded-xl border border-border bg-vanilla-white px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="text-sm font-medium text-deep-chocolate"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-3d focus-ring mt-1 w-full rounded-xl border border-border bg-vanilla-white px-3 py-2.5 text-sm"
            />
          </div>
          {error !== null && (
            <p className="text-sm text-red-700">{error}</p>
          )}
          <Button
            type="submit"
            disabled={pending}
            className="btn-3d w-full bg-caramel-gold text-white hover:bg-caramel-gold/90"
          >
            {pending ? "Signing in…" : "Sign in"}
          </Button>
        </form>
      </div>
    </div>
  );
}
