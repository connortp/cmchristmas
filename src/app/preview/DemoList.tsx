"use client";

import { useState } from "react";
import ListView from "@/components/ListView";
import type { Claim, Item, Viewer } from "@/lib/types";

type Persona = "guest" | "family" | "admin";

export default function DemoList({ items }: { items: Item[] }) {
  const [persona, setPersona] = useState<Persona>("family");
  const byTitle = (t: string) => items.find((i) => i.title.includes(t))?.id;
  const [claims, setClaims] = useState<Claim[]>(
    [
      { item_id: byTitle("Peak Design"), quantity: 1, claimer_name: "Grandma Jo", is_mine: false },
      { item_id: byTitle("Bath Mat"), quantity: 1, claimer_name: "Aunt Sue", is_mine: false },
      { item_id: byTitle("Maldon"), quantity: 1, claimer_name: "Mom", is_mine: false },
    ].filter((c): c is Claim => !!c.item_id),
  );
  const [sent, setSent] = useState<string[]>([]);

  const viewer: Viewer =
    persona === "guest"
      ? { kind: "guest" }
      : persona === "family"
        ? { kind: "family", me: { id: "demo", name: "Uncle Dave", role: "family", email: "dave@example.com" } }
        : { kind: "admin", me: { id: "demo-admin", name: "Connor", role: "admin", email: "connor@example.com" } };

  const fakeLinks = Object.fromEntries(items.map((i) => [i.id, "https://example.com/" + i.id.slice(0, 6)]));

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pb-4">
        <div className="flex items-center gap-1 rounded-full border border-line bg-paper/95 p-1 text-sm shadow-lg backdrop-blur">
          <span className="hidden px-3 text-muted sm:inline">Preview as</span>
          {(
            [
              ["guest", "Guest"],
              ["family", "Family"],
              ["admin", "Connor (admin)"],
            ] as [Persona, string][]
          ).map(([k, label]) => (
            <button
              key={k}
              onClick={() => setPersona(k)}
              className={`rounded-full px-3 py-1.5 font-medium ${persona === k ? "bg-berry text-white" : "text-ink hover:bg-cream"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      
      <ListView
        items={items}
        links={persona === "guest" ? {} : fakeLinks}
        claims={persona === "family" ? claims : []}
        viewer={viewer}
        signInHref="#"
        banner={
          <div className="relative z-10 mb-4 rounded-2xl border border-line bg-paper px-4 py-3 text-sm text-muted shadow-sm">
            <b className="text-ink">Preview mode.</b> Real list, pretend claims. Nothing is saved and no emails go out. Links
            point to example.com here.
            {sent.length > 0 && (
              <div className="mt-3 space-y-1 border-t border-line pt-3">
                <p className="font-medium text-ink">Emails that would have gone out:</p>
                {sent.map((s, i) => (
                  <p key={i}>✉️ {s}</p>
                ))}
              </div>
            )}
          </div>
        }
        handlers={{
          claim: async (item, quantity) => {
            setClaims((cs) => [...cs.filter((c) => !(c.item_id === item.id && c.is_mine)), { item_id: item.id, quantity, claimer_name: "Uncle Dave", is_mine: true }]);
            setSent([
              `To everyone else in the family: “🎁 Uncle Dave is getting ${item.title}”`,
              "To Connor & Madeline: “🎁 Someone just claimed a gift from your list” (no item named)",
            ]);
          },
          release: async (item) => {
            setClaims((cs) => cs.filter((c) => !(c.item_id === item.id && c.is_mine)));
          },
        }}
      />
    </>
  );
}
