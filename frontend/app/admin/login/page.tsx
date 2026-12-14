"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      if (!response.ok) throw new Error("The admin token was not accepted.");
      router.replace("/admin/dashboard");
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[70dvh] max-w-md items-center">
      <form onSubmit={submit} className="glass-strong w-full space-y-5 rounded-3xl p-6 sm:p-8">
        <div>
          <p className="page-kicker text-brand-amber">Admin session</p>
          <h1 className="mt-2 font-display text-2xl text-brand-navy">Admin access</h1>
          <p className="mt-2 text-sm leading-relaxed text-brand-slate">
            Enter the admin token to begin a private, time-limited session.
          </p>
        </div>

        <div>
          <label htmlFor="admin-token" className="mb-2 block text-sm font-medium text-brand-navy">
            Admin token
          </label>
          <input
            id="admin-token"
            name="admin-token"
            type="password"
            value={token}
            onChange={(event) => setToken(event.target.value)}
            autoComplete="current-password"
            required
            className="w-full rounded-xl field-surface px-3.5 py-2.5 text-brand-navy outline-none focus:ring-2 focus:ring-brand-gold/50"
          />
        </div>

        {error && <p role="alert" className="text-sm text-category-education-ink">{error}</p>}

        <button type="submit" disabled={busy} className="btn-gold w-full rounded-xl px-4 py-3 font-semibold disabled:opacity-60">
          {busy ? "Checking…" : "Continue"}
        </button>
      </form>
    </main>
  );
}
