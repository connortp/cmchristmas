"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { TreeIcon } from "@/components/ListView";

export default function WelcomeForm({ email, suggestedName }: { email: string; suggestedName: string }) {
  const supabase = createClient();
  const [name, setName] = useState(suggestedName);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { data, error } = await supabase.rpc("join_list", { p_name: name });
    if (error) {
      setError(error.message);
      setBusy(false);
    } else if (!data) {
      setError("This email was removed from the list. Ask Connor or Madeline if that's a mistake.");
      setBusy(false);
    } else {
      window.location.href = "/";
    }
  }

  return (
    <div className="hero-bg flex min-h-screen items-center justify-center px-4 py-12">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-paper p-8 shadow-2xl">
        <div className="flex items-center gap-2 font-display text-pine-900">
          <TreeIcon className="h-5 w-5 text-gold" /> cmchristmas
        </div>
        <h1 className="mt-8 font-display text-3xl text-pine-900">Welcome! One last thing</h1>
        <p className="mt-2 text-sm text-muted">
          What should we call you? This is the name everyone sees when you claim a gift, like &ldquo;Grandma Jo is getting
          the tripod.&rdquo;
        </p>
        <input
          required
          autoFocus
          autoComplete="name"
          maxLength={60}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Aunt Sue"
          className="mt-6 w-full rounded-xl border border-line bg-white px-4 py-3 text-base outline-none focus:border-pine-700 focus:ring-2 focus:ring-pine-700/15"
        />
        <p className="mt-2 text-xs text-muted">Signed in as {email}</p>
        {error && <p className="mt-3 text-sm text-berry">{error}</p>}
        <button
          disabled={busy || !name.trim()}
          className="mt-5 w-full rounded-xl bg-pine-900 px-4 py-3 font-medium text-cream hover:bg-pine-800 disabled:opacity-60"
        >
          {busy ? "Saving…" : "See the list"}
        </button>
      </form>
    </div>
  );
}
