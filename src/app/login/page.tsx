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
      setError("That sign-in link didn't work here (it may have opened in a different browser). Enter your email again for a fresh link, or use the code from the email.");
  }, []);

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const clean = email.trim().toLowerCase();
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
              Enter your email and we&apos;ll send you a link. Tap it and you&apos;re in. No password, no account to set up.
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
            <div className="mt-8 flex h-14 w-14 items-center justify-center rounded-full bg-pine-100 text-3xl">📬</div>
            <h1 className="mt-5 font-display text-3xl text-pine-900">Check your email</h1>
            <p className="mt-2 text-muted">
              We sent a sign-in link to <b className="text-ink">{email}</b>. Tap it and you&apos;re in. You can close this tab.
            </p>
            <p className="mt-3 text-sm text-muted">Don&apos;t see it after a minute? Check your spam or promotions folder.</p>

            <details className="mt-6 rounded-xl border border-line bg-cream/60 p-4" open={!!code}>
              <summary className="cursor-pointer text-sm font-medium text-pine-900">On a different device? Enter the code from the email</summary>
              <input
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="Code"
                className="mt-4 w-full rounded-xl border border-line bg-white px-4 py-3 text-center text-2xl tracking-[0.4em] outline-none focus:border-pine-700 focus:ring-2 focus:ring-pine-700/15"
              />
              <div className="mt-2 flex gap-2">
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
                  className="flex-1 rounded-xl border border-line bg-white py-2.5 text-sm font-medium text-pine-900 hover:bg-cream"
                >
                  📋 Paste
                </button>
                <button
                  disabled={busy || code.trim().length < 6 || code.trim().length > 10}
                  className="flex-1 rounded-xl bg-pine-900 py-2.5 text-sm font-medium text-cream hover:bg-pine-800 disabled:opacity-60"
                >
                  {busy ? "Checking…" : "Sign in"}
                </button>
              </div>
            </details>
            {error && <p className="mt-3 text-sm text-berry">{error}</p>}
            <button type="button" onClick={() => setStep("email")} className="mt-4 w-full py-2 text-sm text-muted hover:text-ink">
              Use a different email
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
