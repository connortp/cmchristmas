import { redirect } from "next/navigation";
import AdminPanel from "./AdminPanel";
import { getViewer } from "@/lib/viewer";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const { supabase, viewer } = await getViewer();
  if (viewer.kind === "guest") redirect("/login");
  if (viewer.kind !== "admin") redirect("/");
  const [{ data: items }, { data: links }, { data: members }] = await Promise.all([
    supabase.from("items").select("*").eq("archived", false).order("sort_order"),
    supabase.from("item_links").select("item_id, url"),
    supabase.from("members").select("*").order("created_at"),
  ]);
  return (
    <AdminPanel
      me={viewer.me}
      initialItems={items ?? []}
      initialLinks={Object.fromEntries((links ?? []).map((l) => [l.item_id, l.url]))}
      initialMembers={members ?? []}
    />
  );
}
