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
  if (!me) {
    // Not joined yet. Prefill the welcome step with the name Connor & Madeline pre-listed, else Google's name.
    const { data: prelisted } = await supabase.rpc("prelisted_name");
    const suggestedName = String(prelisted || user.user_metadata?.full_name || user.user_metadata?.name || "");
    return { supabase, viewer: { kind: "uninvited", email: user.email ?? "", suggestedName } as Viewer };
  }
  return {
    supabase,
    viewer: (me.role === "admin" ? { kind: "admin", me } : { kind: "family", me }) as Viewer,
  };
}
