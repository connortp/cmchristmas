import { redirect } from "next/navigation";
import LiveList from "@/components/LiveList";
import { loadList } from "@/lib/data";
import { getViewer } from "@/lib/viewer";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { supabase, viewer } = await getViewer();
  if (viewer.kind === "uninvited") redirect("/welcome");
  const { items, links, claims } = await loadList(supabase, viewer);
  return <LiveList items={items} links={links} claims={claims} viewer={viewer} />;
}
