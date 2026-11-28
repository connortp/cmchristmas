"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { SECTIONS, type Section } from "@/lib/types";
import { TreeIcon } from "@/components/ListView";

type Row = {
  id: string;
  section: Section;
  title: string;
  details: string | null;
  price_text: string | null;
  quantity: number;
  sort_order: number;
};
type Member = {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: "admin" | "family";
  notify: boolean;
  active: boolean;
  pending: boolean;
};

const input =
  "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-pine-700 focus:ring-2 focus:ring-pine-700/15";
const btn = "rounded-lg bg-pine-900 px-4 py-2 text-sm font-medium text-cream hover:bg-pine-800 disabled:opacity-60";
const btnGhost = "rounded-lg border border-line px-3 py-2 text-sm hover:bg-cream";

export function parsePastedList(text: string) {
  return text
    .split("\n")
    .map((l) => l.replace(/^\s*[-*•]\s*/, "").trim())
    .filter(Boolean)
    .map((line) => {
      const url = line.match(/https?:\/\/\S+/)?.[0]?.replace(/[)\]]+$/, "") ?? null;
      let rest = url ? line.replace(url, "") : line;
      const price = rest.match(/\$\s?\d[\d,.]*(\s?[-–\/]\s?\$?\d[\d,.]*)?/)?.[0] ?? null;
      if (price) rest = rest.replace(price, "");
      const title = rest.replace(/[\s\-–—|,:()\[\]]+$/g, "").replace(/^[\s\-–—|,:]+/, "").replace(/\s{2,}/g, " ").trim();
      return { title, price_text: price?.replace(/\s/g, "") ?? null, url };
    })
    .filter((r) => r.title);
}

export default function AdminPanel({
  me,
  initialItems,
  initialLinks,
  initialMembers,
}: {
  me: { name: string };
  initialItems: Row[];
  initialLinks: Record<string, string>;
  initialMembers: Member[];
}) {
  const supabase = createClient();
  const [tab, setTab] = useState<"items" | "family">("items");
  const [items, setItems] = useState(initialItems);
  const [links, setLinks] = useState(initialLinks);
  const [members, setMembers] = useState(initialMembers);
  const [msg, setMsg] = useState<string | null>(null);

  function say(m: string) {
    setMsg(m);
    setTimeout(() => setMsg(null), 3000);
  }

  async function saveItem(row: Row, url: string) {
    const { id, ...fields } = row;
    const { error } = await supabase.from("items").update(fields).eq("id", id);
    if (error) return say(error.message);
    if (url) await supabase.from("item_links").upsert({ item_id: id, url });
    else if (links[id]) await supabase.from("item_links").update({ url: "" }).eq("item_id", id);
    setItems((xs) => xs.map((x) => (x.id === id ? row : x)));
    setLinks((l) => ({ ...l, [id]: url }));
    say("Saved");
  }

  async function archiveItem(id: string) {
    if (!confirm("Remove this item from the list?")) return;
    const { error } = await supabase.from("items").update({ archived: true }).eq("id", id);
    if (error) return say(error.message);
    setItems((xs) => xs.filter((x) => x.id !== id));
    say("Removed");
  }

  async function addItems(rows: { title: string; price_text: string | null; url: string | null; details?: string | null }[], section: Section) {
    const base = Math.max(0, ...items.filter((i) => i.section === section).map((i) => i.sort_order)) + 1;
    const { data, error } = await supabase
      .from("items")
      .insert(rows.map((r, i) => ({ section, title: r.title, price_text: r.price_text, details: r.details ?? null, sort_order: base + i })))
      .select("id, section, title, details, price_text, quantity, sort_order");
    if (error || !data) return say(error?.message ?? "Couldn't add");
    const linkRows = data.map((d, i) => ({ item_id: d.id, url: rows[i].url })).filter((l) => l.url) as { item_id: string; url: string }[];
    if (linkRows.length) await supabase.from("item_links").insert(linkRows);
    setItems((xs) => [...xs, ...(data as Row[])]);
    setLinks((l) => ({ ...l, ...Object.fromEntries(linkRows.map((r) => [r.item_id, r.url])) }));
    say(`Added ${data.length} item${data.length === 1 ? "" : "s"}`);
  }

  return (
    <div className="min-h-screen">
      <header className="hero-bg text-cream">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
          <Link href="/" className="flex items-center gap-2 font-display text-lg">
            <TreeIcon className="h-5 w-5 text-gold" /> cmchristmas
          </Link>
          <Link href="/" className="rounded-full bg-white/10 px-3 py-1.5 text-sm hover:bg-white/20">
            Back to list
          </Link>
        </div>
        <div className="mx-auto max-w-5xl px-5 pb-10">
          <h1 className="font-display text-4xl">Manage the list</h1>
          <p className="mt-2 text-cream/75">Hi {me.name}. Edit gifts and who&apos;s invited. Claims stay hidden from you here too.</p>
          <div className="mt-6 flex gap-2">
            {(["items", "family"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-full px-4 py-2 text-sm font-medium ${tab === t ? "bg-cream text-pine-900" : "bg-white/10 hover:bg-white/20"}`}
              >
                {t === "items" ? `Gifts (${items.length})` : `Family (${members.filter((m) => m.active).length})`}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-5">
        {tab === "items" ? (
          <>
            <AddItems onAdd={addItems} />
            {SECTIONS.map((s) => (
              <section key={s.key} className="mb-10">
                <h2 className="mb-3 font-display text-2xl text-pine-900">{s.title}</h2>
                <div className="space-y-3">
                  {items
                    .filter((i) => i.section === s.key)
                    .map((i) => (
                      <ItemEditor key={i.id} row={i} url={links[i.id] ?? ""} onSave={saveItem} onArchive={archiveItem} />
                    ))}
                </div>
              </section>
            ))}
          </>
        ) : (
          <FamilyEditor members={members} setMembers={setMembers} say={say} />
        )}
      </main>

      {msg && (
        <div className="fixed inset-x-0 bottom-6 z-50 flex justify-center">
          <div className="rounded-full bg-pine-950 px-5 py-3 text-sm text-cream shadow-lg">{msg}</div>
        </div>
      )}
    </div>
  );
}

function ItemEditor({
  row,
  url,
  onSave,
  onArchive,
}: {
  row: Row;
  url: string;
  onSave: (r: Row, url: string) => Promise<void>;
  onArchive: (id: string) => Promise<void>;
}) {
  const [r, setR] = useState(row);
  const [u, setU] = useState(url);
  const [open, setOpen] = useState(false);
  const dirty = JSON.stringify(r) !== JSON.stringify(row) || u !== url;
  if (!open)
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-between gap-4 rounded-xl border border-line bg-paper px-4 py-3 text-left hover:shadow-sm"
      >
        <span className="font-medium">{row.title}</span>
        <span className="flex shrink-0 items-center gap-3 text-sm text-muted">
          {row.quantity > 1 && <span>×{row.quantity}</span>}
          {row.price_text}
          {url ? "🔗" : ""}
          <span className="text-pine-700">Edit</span>
        </span>
      </button>
    );
  return (
    <div className="rounded-xl border border-pine-700/40 bg-paper p-4 shadow-sm">
      <div className="grid gap-3 sm:grid-cols-6">
        <label className="sm:col-span-4">
          <span className="text-xs text-muted">Name</span>
          <input className={input} value={r.title} onChange={(e) => setR({ ...r, title: e.target.value })} />
        </label>
        <label className="sm:col-span-2">
          <span className="text-xs text-muted">Price</span>
          <input className={input} value={r.price_text ?? ""} onChange={(e) => setR({ ...r, price_text: e.target.value || null })} />
        </label>
        <label className="sm:col-span-6">
          <span className="text-xs text-muted">Details (color, size, notes)</span>
          <input className={input} value={r.details ?? ""} onChange={(e) => setR({ ...r, details: e.target.value || null })} />
        </label>
        <label className="sm:col-span-4">
          <span className="text-xs text-muted">Link</span>
          <input className={input} value={u} placeholder="https://" onChange={(e) => setU(e.target.value)} />
        </label>
        <label className="sm:col-span-1">
          <span className="text-xs text-muted">How many</span>
          <input
            type="number"
            min={1}
            className={input}
            value={r.quantity}
            onChange={(e) => setR({ ...r, quantity: Math.max(1, Number(e.target.value) || 1) })}
          />
        </label>
        <label className="sm:col-span-1">
          <span className="text-xs text-muted">For</span>
          <select className={input} value={r.section} onChange={(e) => setR({ ...r, section: e.target.value as Section })}>
            <option value="both">Both</option>
            <option value="madeline">Madeline</option>
            <option value="connor">Connor</option>
          </select>
        </label>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className={btn} disabled={!dirty} onClick={() => onSave(r, u.trim())}>
          Save
        </button>
        <button className={btnGhost} onClick={() => { setR(row); setU(url); setOpen(false); }}>
          Close
        </button>
        <button className="ml-auto rounded-lg px-3 py-2 text-sm text-berry hover:bg-berry-50" onClick={() => onArchive(row.id)}>
          Remove
        </button>
      </div>
    </div>
  );
}

function AddItems({ onAdd }: { onAdd: (rows: { title: string; price_text: string | null; url: string | null }[], s: Section) => Promise<void> }) {
  const [text, setText] = useState("");
  const [section, setSection] = useState<Section>("both");
  const [busy, setBusy] = useState(false);
  const parsed = parsePastedList(text);
  return (
    <div className="mb-10 rounded-2xl border border-line bg-paper p-5">
      <h2 className="font-display text-xl text-pine-900">Add gifts</h2>
      <p className="mt-1 text-sm text-muted">
        Paste lines straight from your Google Doc, one gift per line. We&apos;ll pull out the name, price and link.
      </p>
      <textarea
        className={`${input} mt-3 h-32 font-mono`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={"Peak Design Mobile Tripod - $63.80 - https://www.peakdesign.com/...\nSalad spinner"}
      />
      {parsed.length > 0 && (
        <ul className="mt-3 space-y-1 text-sm">
          {parsed.map((p, i) => (
            <li key={i} className="flex gap-3 rounded-lg bg-cream px-3 py-1.5">
              <span className="font-medium">{p.title}</span>
              {p.price_text && <span className="text-muted">{p.price_text}</span>}
              {p.url && <span className="truncate text-pine-700">🔗 {p.url}</span>}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <select className={`${input} w-auto`} value={section} onChange={(e) => setSection(e.target.value as Section)}>
          <option value="both">For both of us</option>
          <option value="madeline">For Madeline</option>
          <option value="connor">For Connor</option>
        </select>
        <button
          className={btn}
          disabled={busy || parsed.length === 0}
          onClick={async () => {
            setBusy(true);
            await onAdd(parsed, section);
            setText("");
            setBusy(false);
          }}
        >
          Add {parsed.length || ""} to list
        </button>
      </div>
    </div>
  );
}

function FamilyEditor({
  members,
  setMembers,
  say,
}: {
  members: Member[];
  setMembers: React.Dispatch<React.SetStateAction<Member[]>>;
  say: (m: string) => void;
}) {
  const supabase = createClient();
  const [form, setForm] = useState({ name: "", email: "", phone: "", role: "family" as Member["role"] });

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { data, error } = await supabase
      .from("members")
      .insert({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim() || null,
        role: form.role,
        // Family added here go on the mailing list until they sign up and pick their own name.
        pending: form.role === "family",
      })
      .select()
      .single();
    if (error) return say(error.code === "23505" ? "That email is already on the list" : error.message);
    setMembers((m) => [...m, data]);
    setForm({ name: "", email: "", phone: "", role: "family" });
    say(`Added ${data.name || data.email}`);
  }

  async function update(id: string, patch: Partial<Member>) {
    const { error } = await supabase.from("members").update(patch).eq("id", id);
    if (error) return say(error.message);
    setMembers((ms) => ms.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  }

  return (
    <>
      <form onSubmit={add} className="mb-8 rounded-2xl border border-line bg-paper p-5">
        <h2 className="font-display text-xl text-pine-900">Add someone</h2>
        <p className="mt-1 text-sm text-muted">
          Anyone can join by signing in at cmchristmas.com. Family you add here go on the mailing list: they get &ldquo;gift claimed&rdquo; emails right away, and when they sign up their own name and settings take over. Adding someone doesn&apos;t send them anything.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <input className={input} placeholder="Name (optional, e.g. Grandma Jo)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input required type="email" className={input} placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className={input} placeholder="Phone (optional, for texts later)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <select className={input} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Member["role"] })}>
            <option value="family">Family (can claim)</option>
            <option value="admin">Admin (list owner)</option>
          </select>
        </div>
        <button className={`${btn} mt-3`}>Add to list</button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-line bg-paper">
        {members.map((m) => (
          <div key={m.id} className={`flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 last:border-0 ${m.active ? "" : "opacity-50"}`}>
            <div className="min-w-0 flex-1">
              <p className="font-medium">
                {m.name || <span className="text-muted">No name yet</span>}{" "}
                {m.role === "admin" && <span className="ml-1 rounded-full bg-gold-50 px-2 py-0.5 text-xs text-[#7a5d16]">admin</span>}
                {m.pending && <span className="ml-1 rounded-full bg-cream px-2 py-0.5 text-xs text-muted">mailing list · not signed up yet</span>}
              </p>
              <p className="truncate text-sm text-muted">
                {m.email}
                {m.phone ? ` · ${m.phone}` : ""}
              </p>
            </div>
            <label className="flex items-center gap-2 text-sm text-muted">
              <input type="checkbox" className="accent-pine-800" checked={m.notify} onChange={(e) => update(m.id, { notify: e.target.checked })} />
              Emails
            </label>
            <button className={btnGhost} onClick={() => update(m.id, { active: !m.active })}>
              {m.active ? "Remove" : "Restore"}
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
