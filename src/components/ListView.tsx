"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { SECTIONS, type Claim, type Item, type Section, type Viewer } from "@/lib/types";

export type ClaimHandlers = {
  claim: (item: Item, quantity: number) => Promise<void>;
  release: (item: Item) => Promise<void>;
};

type Props = {
  items: Item[];
  links: Record<string, string>;
  claims: Claim[];
  viewer: Viewer;
  handlers: ClaimHandlers;
  signInHref?: string;
  banner?: React.ReactNode;
};

type Filter = "all" | Section;

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export default function ListView({ items, links, claims, viewer, handlers, signInHref = "/login", banner }: Props) {
  const [filter, setFilter] = useState<Filter>("all");
  const [hideClaimed, setHideClaimed] = useState(false);
  const [prompt, setPrompt] = useState<null | { reason: "link" | "claim" }>(null);
  const [confirming, setConfirming] = useState<Item | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const isFamily = viewer.kind === "family";
  const canSeeLinks = viewer.kind === "family" || viewer.kind === "admin";

  const claimsByItem = useMemo(() => {
    const map = new Map<string, Claim[]>();
    for (const c of claims) map.set(c.item_id, [...(map.get(c.item_id) ?? []), c]);
    return map;
  }, [claims]);

  const status = (item: Item) => {
    const cs = claimsByItem.get(item.id) ?? [];
    const taken = cs.reduce((n, c) => n + c.quantity, 0);
    const mine = cs.find((c) => c.is_mine);
    const others = cs.filter((c) => !c.is_mine);
    return { taken, mine, others, full: taken >= item.quantity, left: Math.max(item.quantity - taken, 0) };
  };

  const visibleSections = SECTIONS.filter((s) => filter === "all" || filter === s.key);
  const total = items.length;
  const fullyClaimed = isFamily ? items.filter((i) => status(i).full).length : 0;

  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3800);
  }

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <header className="hero-bg text-cream">
        <div className="mx-auto max-w-5xl px-5 pb-14 pt-6 sm:pb-20">
          <nav className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 font-display text-lg tracking-tight">
              <TreeIcon className="h-5 w-5 text-gold" /> cmchristmas
            </span>
            <div className="flex items-center gap-3">
              {viewer.kind === "admin" && (
                <Link href="/admin" className="rounded-full bg-white/10 px-3 py-1.5 hover:bg-white/20">
                  Manage list
                </Link>
              )}
              {viewer.kind === "guest" ? (
                <Link href={signInHref} className="rounded-full bg-cream px-4 py-1.5 font-medium text-pine-900 hover:bg-white">
                  Sign in
                </Link>
              ) : (
                <form action="/auth/signout" method="post" className="flex items-center gap-3">
                  <span className="hidden text-cream/70 sm:inline">
                    {viewer.kind === "uninvited" ? viewer.email : `Hi, ${viewer.me.name}`}
                  </span>
                  <button className="rounded-full bg-white/10 px-3 py-1.5 hover:bg-white/20">Sign out</button>
                </form>
              )}
            </div>
          </nav>

          <div className="mt-12 max-w-2xl sm:mt-16">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-gold">Christmas 2026</p>
            <h1 className="mt-3 font-display text-4xl leading-[1.05] sm:text-6xl">
              Connor &amp; Madeline&apos;s Christmas List
            </h1>
            <p className="mt-5 max-w-xl text-base text-cream/80 sm:text-lg">
              {viewer.kind === "admin"
                ? "You're seeing the list the way it'll look to everyone, minus the claims. Those stay hidden from you two so the surprise survives."
                : "Pick something, tap “I'm getting this,” and everyone else on the list will know it's taken. No more doubling up."}
            </p>
            {isFamily && (
              <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm">
                <span className="font-semibold text-gold">{fullyClaimed}</span> of {total} gifts claimed so far
              </p>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto -mt-8 max-w-5xl px-4 pb-24 sm:px-5">
        {banner}
        {viewer.kind === "uninvited" && (
          <Notice tone="berry">
            You&apos;re signed in as <b>{viewer.email}</b>, but that email isn&apos;t on the invite list yet. Ask Connor or Madeline
            to add you, then sign in again.
          </Notice>
        )}
        {viewer.kind === "admin" && (
          <Notice tone="gold">
            <b>Admin view.</b> Claims are hidden from you on purpose. You&apos;ll get a vague &ldquo;someone grabbed a gift&rdquo; email
            when something is claimed, nothing more.
          </Notice>
        )}

        {/* Filters */}
        <div className="sticky top-0 z-20 -mx-4 mb-6 bg-cream/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:border-line sm:bg-paper/90 sm:px-3 sm:shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ["all", "Everything"],
                ["both", "For both"],
                ["madeline", "Madeline"],
                ["connor", "Connor"],
              ] as [Filter, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  filter === key ? "bg-pine-900 text-cream" : "bg-pine-100 text-pine-900 hover:bg-pine-100/70"
                }`}
              >
                {label}
              </button>
            ))}
            {isFamily && (
              <label className="ml-auto flex cursor-pointer items-center gap-2 text-sm text-muted">
                <input
                  type="checkbox"
                  checked={hideClaimed}
                  onChange={(e) => setHideClaimed(e.target.checked)}
                  className="h-4 w-4 accent-pine-800"
                />
                Hide claimed
              </label>
            )}
          </div>
        </div>

        {visibleSections.map((section) => {
          const sectionItems = items
            .filter((i) => i.section === section.key)
            .filter((i) => !(hideClaimed && isFamily && status(i).full && !status(i).mine));
          if (sectionItems.length === 0) return null;
          return (
            <section key={section.key} className="mb-12">
              <div className="mb-4 flex items-end justify-between gap-4 px-1">
                <div>
                  <h2 className="font-display text-2xl text-pine-900 sm:text-3xl">{section.title}</h2>
                  {section.note && <p className="mt-1 max-w-2xl text-sm italic text-muted">{section.note}</p>}
                </div>
                <span className="shrink-0 text-sm text-muted">{sectionItems.length} ideas</span>
              </div>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {sectionItems.map((item) => {
                  const s = status(item);
                  const url = links[item.id];
                  const dim = isFamily && s.full && !s.mine;
                  return (
                    <li
                      key={item.id}
                      className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-paper shadow-[0_1px_0_rgba(0,0,0,0.03)] transition ${
                        s.mine && isFamily ? "border-pine-700 ring-2 ring-pine-700/15" : "border-line hover:shadow-md"
                      } ${dim ? "opacity-70" : ""}`}
                    >
                      {isFamily && s.full && !s.mine && <div className="claimed-ribbon h-1.5 w-full" />}
                      {isFamily && s.mine && <div className="h-1.5 w-full bg-pine-700" />}
                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className={`font-display text-lg leading-snug text-ink ${dim ? "line-through decoration-berry/60" : ""}`}>
                            {item.title}
                          </h3>
                          {item.price_text && (
                            <span className="shrink-0 rounded-full bg-gold-50 px-2.5 py-1 text-xs font-semibold text-[#7a5d16]">
                              {item.price_text}
                            </span>
                          )}
                        </div>
                        {item.details && <p className="mt-2 text-sm leading-relaxed text-muted">{item.details}</p>}

                        <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted">
                          {item.quantity > 1 && (
                            <span className="rounded-full bg-pine-100 px-2 py-0.5 text-pine-900">
                              Wants {item.quantity}
                              {isFamily && s.taken > 0 && ` · ${s.left} left`}
                            </span>
                          )}
                          {canSeeLinks && url && <span className="rounded-full bg-cream px-2 py-0.5">{hostOf(url)}</span>}
                          {canSeeLinks && !url && <span className="rounded-full bg-cream px-2 py-0.5">Any store</span>}
                        </div>

                        {isFamily && (s.others.length > 0 || s.mine) && (
                          <div className="mt-4 space-y-1 text-sm">
                            {s.mine && (
                              <p className="flex items-center gap-1.5 font-medium text-pine-800">
                                <CheckIcon className="h-4 w-4" /> You&apos;re getting {item.quantity > 1 ? `${s.mine.quantity}` : "this"}
                              </p>
                            )}
                            {s.others.map((c) => (
                              <p key={c.claimer_name} className="flex items-center gap-1.5 text-berry">
                                <GiftIcon className="h-4 w-4" /> {c.claimer_name} is getting {item.quantity > 1 ? c.quantity : "this"}
                              </p>
                            ))}
                          </div>
                        )}

                        <div className="mt-auto flex gap-2 pt-5">
                          {/* Link button */}
                          {canSeeLinks ? (
                            url ? (
                              <a
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line px-3 py-2.5 text-sm font-medium text-ink hover:bg-cream"
                              >
                                View item <ArrowIcon className="h-3.5 w-3.5" />
                              </a>
                            ) : null
                          ) : (
                            <button
                              onClick={() => setPrompt({ reason: "link" })}
                              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line px-3 py-2.5 text-sm font-medium text-ink hover:bg-cream"
                            >
                              <LockIcon className="h-3.5 w-3.5" /> View item
                            </button>
                          )}

                          {/* Claim button */}
                          {viewer.kind === "guest" && (
                            <button
                              onClick={() => setPrompt({ reason: "claim" })}
                              className="flex-1 rounded-xl bg-pine-900 px-3 py-2.5 text-sm font-medium text-cream hover:bg-pine-800"
                            >
                              I&apos;m getting this
                            </button>
                          )}
                          {isFamily &&
                            (s.mine ? (
                              <button
                                onClick={async () => {
                                  await handlers.release(item);
                                  flash("Released. It's back up for grabs.");
                                }}
                                className="flex-1 rounded-xl bg-pine-100 px-3 py-2.5 text-sm font-medium text-pine-900 hover:bg-pine-100/70"
                              >
                                Undo claim
                              </button>
                            ) : s.full ? (
                              <span className="flex flex-1 items-center justify-center rounded-xl bg-berry-50 px-3 py-2.5 text-sm font-medium text-berry">
                                Claimed
                              </span>
                            ) : (
                              <button
                                onClick={() => setConfirming(item)}
                                className="flex-1 rounded-xl bg-pine-900 px-3 py-2.5 text-sm font-medium text-cream hover:bg-pine-800"
                              >
                                I&apos;m getting this
                              </button>
                            ))}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}

        <footer className="mt-16 text-center text-sm text-muted">
          Made with <span className="text-berry">♥</span> for the family · Merry Christmas
          <span className="mt-2 block text-xs">
            <Link href="/privacy" className="hover:text-ink">Privacy</Link> ·{" "}
            <Link href="/terms" className="hover:text-ink">Terms</Link>
          </span>
        </footer>
      </main>

      {prompt && (
        <Modal onClose={() => setPrompt(null)}>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-pine-100 text-pine-900">
            <GiftIcon className="h-6 w-6" />
          </div>
          <h3 className="text-center font-display text-2xl text-pine-900">Quick sign-in first</h3>
          <p className="mt-2 text-center text-sm text-muted">
            {prompt.reason === "link"
              ? "Sign in with Google or your email to see store links. No password or account setup."
              : "So everyone knows who's getting what, sign in first with Google or your email. No password or account setup."}
          </p>
          <Link
            href={signInHref}
            className="mt-6 block rounded-xl bg-pine-900 px-4 py-3 text-center font-medium text-cream hover:bg-pine-800"
          >
            Sign in
          </Link>
          <button onClick={() => setPrompt(null)} className="mt-2 w-full py-2 text-sm text-muted hover:text-ink">
            Keep browsing
          </button>
        </Modal>
      )}

      {confirming && (
        <ConfirmClaim
          item={confirming}
          left={status(confirming).left}
          onClose={() => setConfirming(null)}
          onConfirm={async (qty) => {
            await handlers.claim(confirming, qty);
            setConfirming(null);
            flash("It's yours! Everyone's been told it's taken. 🎁");
          }}
        />
      )}

      {toast && (
        <div className="fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
          <div className="rounded-full bg-pine-950 px-5 py-3 text-sm text-cream shadow-lg">{toast}</div>
        </div>
      )}
    </div>
  );
}

function ConfirmClaim({
  item,
  left,
  onClose,
  onConfirm,
}: {
  item: Item;
  left: number;
  onClose: () => void;
  onConfirm: (qty: number) => Promise<void>;
}) {
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <Modal onClose={onClose}>
      <h3 className="font-display text-2xl text-pine-900">Claim this gift?</h3>
      <p className="mt-1 font-medium text-ink">{item.title}</p>
      {left > 1 && (
        <div className="mt-5">
          <label className="text-sm text-muted">How many are you getting? ({left} left)</label>
          <div className="mt-2 flex items-center gap-3">
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="h-10 w-10 rounded-full border border-line text-lg hover:bg-cream"
            >
              −
            </button>
            <span className="w-8 text-center text-xl font-semibold">{qty}</span>
            <button
              onClick={() => setQty((q) => Math.min(left, q + 1))}
              className="h-10 w-10 rounded-full border border-line text-lg hover:bg-cream"
            >
              +
            </button>
          </div>
        </div>
      )}
      <p className="mt-5 rounded-xl bg-cream p-3 text-sm text-muted">
        Everyone else on the list gets an email saying you&apos;re getting it. Connor &amp; Madeline only hear that
        <i> something</i> was claimed. You can undo this later.
      </p>
      {error && <p className="mt-3 text-sm text-berry">{error}</p>}
      <div className="mt-6 flex gap-2">
        <button onClick={onClose} className="flex-1 rounded-xl border border-line px-4 py-3 font-medium hover:bg-cream">
          Cancel
        </button>
        <button
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setError(null);
            try {
              await onConfirm(qty);
            } catch (e) {
              setError(e instanceof Error ? e.message : "Something went wrong");
              setBusy(false);
            }
          }}
          className="flex-1 rounded-xl bg-pine-900 px-4 py-3 font-medium text-cream hover:bg-pine-800 disabled:opacity-60"
        >
          {busy ? "Claiming…" : "Yes, I'm getting it"}
        </button>
      </div>
    </Modal>
  );
}

export function Modal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-pine-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-t-3xl bg-paper p-6 shadow-2xl sm:rounded-3xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

export function Notice({ tone, children }: { tone: "gold" | "berry"; children: React.ReactNode }) {
  const cls = tone === "gold" ? "border-gold/40 bg-gold-50 text-[#5e4812]" : "border-berry/30 bg-berry-50 text-berry-700";
  return <div className={`relative z-10 mb-4 rounded-2xl border px-4 py-3 text-sm shadow-sm ${cls}`}>{children}</div>;
}

type IconProps = { className?: string };
export function TreeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12 2l1.2 2.4 2.6.4-1.9 1.8.5 2.6L12 8l-2.4 1.2.5-2.6-1.9-1.8 2.6-.4L12 2zM12 9l5 6h-2.5l4 5H5.5l4-5H7l5-6zM10.5 20h3v2h-3z" />
    </svg>
  );
}
function GiftIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M12 8v13M19 12v7a2 2 0 01-2 2H7a2 2 0 01-2-2v-7M7.5 8a2.5 2.5 0 010-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 010 5" />
    </svg>
  );
}
function CheckIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}
function ArrowIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M7 17L17 7M8 7h9v9" />
    </svg>
  );
}
function LockIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 018 0v4" />
    </svg>
  );
}
