"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { TreeIcon } from "@/components/ListView";

export default function LoginPage() {
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("error") === "link")
      setError("That sign-in link didn't work here (it may have opened in a different browser). Enter your email again and use the code instead.");
  }, []);

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const clean = email.trim().toLowerCase();
    const { data: invited } = await supabase.rpc("is_invited", { p_email: clean });
    if (!invited) {
      setBusy(false);
      setError("That email isn't on the family list yet. Ask Connor or Madeline to add you.");
      return;
    }
    const { error } = await supabase.auth.signInWithOtp({
      email: clean,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setBusy(false);
    if (error) setError(error.message);
    else setStep("code");
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token: code.trim(), type: "email" });
    setBusy(false);
    if (error) setError("That code didn't work. Check it, or use the link in the email.");
    else window.location.href = "/";
  }

  return (
    <div className="hero-bg flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl bg-paper p-8 shadow-2xl">
        <Link href="/" className="flex items-center gap-2 font-display text-pine-900">
          <TreeIcon className="h-5 w-5 text-gold" /> cmchristmas
        </Link>
        {step === "email" ? (
          <form onSubmit={sendCode}>
            <h1 className="mt-8 font-display text-3xl text-pine-900">Sign in</h1>
            <p className="mt-2 text-sm text-muted">
              Enter the email Connor or Madeline invited. We&apos;ll email you a sign-in link and code. No password.
            </p>
            <input
              type="email"
              required
              autoFocus
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-6 w-full rounded-xl border border-line bg-white px-4 py-3 text-base outline-none focus:border-pine-700 focus:ring-2 focus:ring-pine-700/15"
            />
            {error && <p className="mt-3 text-sm text-berry">{error}</p>}
            <button
              disabled={busy}
              className="mt-4 w-full rounded-xl bg-pine-900 px-4 py-3 font-medium text-cream hover:bg-pine-800 disabled:opacity-60"
            >
              {busy ? "Sending…" : "Email me a sign-in link"}
            </button>
          </form>
        ) : (
          <form onSubmit={verify}>
            <h1 className="mt-8 font-display text-3xl text-pine-900">Check your email</h1>
            <p className="mt-2 text-sm text-muted">
              We sent an email to <b className="text-ink">{email}</b>. Type the code from it below, or just tap the sign-in link in the email.
            </p>
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              placeholder="Code"
              className="mt-6 w-full rounded-xl border border-line bg-white px-4 py-3 text-center text-2xl tracking-[0.4em] outline-none focus:border-pine-700 focus:ring-2 focus:ring-pine-700/15"
            />
            <button
              type="button"
              onClick={async () => {
                try {
                  const t = (await navigator.clipboard.readText()).replace(/\D/g, "");
                  if (t) setCode(t);
                  else setError("Nothing to paste. Copy the code from the email first.");
                } catch {
                  setError("Your browser blocked pasting. Tap and hold the box to paste instead.");
                }
              }}
              className="mt-2 w-full rounded-xl border border-line py-2.5 text-sm font-medium text-pine-900 hover:bg-cream"
            >
              📋 Paste code
            </button>
            {error && <p className="mt-3 text-sm text-berry">{error}</p>}
            <button
              disabled={busy || code.trim().length < 6 || code.trim().length > 10}
              className="mt-4 w-full rounded-xl bg-pine-900 px-4 py-3 font-medium text-cream hover:bg-pine-800 disabled:opacity-60"
            >
              {busy ? "Checking…" : "Sign in"}
            </button>
            <button type="button" onClick={() => setStep("email")} className="mt-2 w-full py-2 text-sm text-muted hover:text-ink">
              Use a different email
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
