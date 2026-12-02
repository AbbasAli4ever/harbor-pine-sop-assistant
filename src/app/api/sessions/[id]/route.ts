import { NextResponse } from "next/server";
import { getUser } from "@/lib/supabase/server";

export async function DELETE(_: Request, ctx: RouteContext<"/api/sessions/[id]">) {
  const { id } = await ctx.params;
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Please log in." }, { status: 401 });
  const { error } = await supabase.from("chat_sessions").delete().eq("id", id);
  if (error) return NextResponse.json({ error: "Could not delete the chat." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
