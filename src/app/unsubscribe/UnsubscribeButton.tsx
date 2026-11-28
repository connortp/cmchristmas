"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function UnsubscribeButton({ token }: { token: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [email, setEmail] = useState("");

  if (state === "done")
    return (
      <>
        <h1 className="mt-8 font-display text-3xl text-pine-900">You&apos;re unsubscribed</h1>
        <p className="mt-2 text-muted">
          <b className="text-ink">{email}</b> won&apos;t get any more &ldquo;gift claimed&rdquo; emails. You can still browse and
          claim gifts on the list anytime.
        </p>
        <Link href="/" className="mt-6 block rounded-xl bg-pine-900 px-4 py-3 text-center font-medium text-cream hover:bg-pine-800">
          Back to the list
        </Link>
      </>
    );

  return (
    <>
      <h1 className="mt-8 font-display text-3xl text-pine-900">Stop gift emails?</h1>
      <p className="mt-2 text-muted">
        You&apos;ll stop getting an email each time someone claims a gift. You can still use the list.
      </p>
      {state === "error" && (
        <p className="mt-3 text-sm text-berry">That link didn&apos;t work. Ask Connor or Madeline to turn off your emails.</p>
      )}
      <button
        disabled={state === "busy" || !token}
        onClick={async () => {
          setState("busy");
          const { data, error } = await createClient().rpc("unsubscribe", { p_token: token });
          if (error || !data) setState("error");
          else {
            setEmail(String(data));
            setState("done");
          }
        }}
        className="mt-6 w-full rounded-xl bg-pine-900 px-4 py-3 font-medium text-cream hover:bg-pine-800 disabled:opacity-60"
      >
        {state === "busy" ? "Saving…" : "Yes, stop the emails"}
      </button>
      <Link href="/" className="mt-2 block py-2 text-center text-sm text-muted hover:text-ink">
        Never mind
      </Link>
    </>
  );
}
