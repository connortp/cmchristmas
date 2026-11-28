import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sendClaimEmails } from "@/lib/email";

export async function POST(request: Request) {
  const { itemId, quantity } = await request.json().catch(() => ({}));
  if (typeof itemId !== "string") return NextResponse.json({ error: "Missing item" }, { status: 400 });
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("claim_item", { p_item_id: itemId, p_quantity: Number(quantity) || 1 });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  try {
    await sendClaimEmails(data);
  } catch (e) {
    console.error("Email send failed", e);
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const { itemId } = await request.json().catch(() => ({}));
  if (typeof itemId !== "string") return NextResponse.json({ error: "Missing item" }, { status: 400 });
  const supabase = await createClient();
  const { error } = await supabase.rpc("release_claim", { p_item_id: itemId });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
