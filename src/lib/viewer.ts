import { createClient } from "@/lib/supabase/server";
import type { Me, Viewer } from "./types";

export async function getViewer() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, viewer: { kind: "guest" } as Viewer };
  const { data } = await supabase.rpc("whoami");
  const me = data as Me;
  if (!me) return { supabase, viewer: {
        kind: "uninvited",
        email: user.email ?? "",
        suggestedName: (user.user_metadata?.full_name ?? user.user_metadata?.name ?? "") as string,
      } as Viewer };
  return {
    supabase,
    viewer: (me.role === "admin" ? { kind: "admin", me } : { kind: "family", me }) as Viewer,
  };
}
