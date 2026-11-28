"use client";

import { useRouter } from "next/navigation";
import ListView from "./ListView";
import type { Claim, Item, Viewer } from "@/lib/types";

export default function LiveList(props: { items: Item[]; links: Record<string, string>; claims: Claim[]; viewer: Viewer }) {
  const router = useRouter();
  async function call(method: "POST" | "DELETE", body: object) {
    const res = await fetch("/api/claim", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error ?? "Something went wrong");
    router.refresh();
  }
  return (
    <ListView
      {...props}
      handlers={{
        claim: (item, quantity) => call("POST", { itemId: item.id, quantity }),
        release: (item) => call("DELETE", { itemId: item.id }),
      }}
    />
  );
}
