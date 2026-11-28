import { createClient } from "@supabase/supabase-js";
import DemoList from "./DemoList";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase/config";
import type { Item } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Preview · Connor & Madeline's Christmas List", robots: { index: false } };

// A sandbox to see the site from each person's point of view. Uses the real list,
// but claims here are pretend: nothing is saved and no emails are sent.
export default async function PreviewPage() {
  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
  const { data } = await supabase
    .from("items")
    .select("id, section, title, details, price_text, price_cents, quantity, sort_order")
    .eq("archived", false)
    .order("sort_order");
  return <DemoList items={(data ?? []) as Item[]} />;
}
