import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Fallback for the default Supabase link format (PKCE code). This only works in
// the same browser that requested the email, so on failure send people back to
// enter the code instead.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}/`);
  }
  return NextResponse.redirect(`${origin}/login?error=link`);
}
