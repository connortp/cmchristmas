import type { SupabaseClient } from "@supabase/supabase-js";
import type { Claim, Item, Viewer } from "./types";

const ITEM_COLS = "id, section, title, details, price_text, price_cents, quantity, sort_order";

export async function loadList(supabase: SupabaseClient, viewer: Viewer) {
  const { data: items } = await supabase
    .from("items")
    .select(ITEM_COLS)
    .eq("archived", false)
    .order("sort_order")
    .order("created_at");

  let links: Record<string, string> = {};
  if (viewer.kind === "family" || viewer.kind === "admin") {
    const { data } = await supabase.from("item_links").select("item_id, url");
    links = Object.fromEntries((data ?? []).map((l) => [l.item_id, l.url]));
  }

  let claims: Claim[] = [];
  if (viewer.kind === "family") {
    const { data } = await supabase.rpc("get_claims");
    claims = (data ?? []) as Claim[];
  }
  return { items: (items ?? []) as Item[], links, claims };
}
