import { NextResponse } from "next/server";
import { z } from "zod";
import { getUser } from "@/lib/supabase/server";
import { answerQuestion, type HistoryTurn } from "@/lib/answer";

export const maxDuration = 60;

const body = z.object({
  sessionId: z.string().uuid().nullish(),
  question: z.string().trim().min(1).max(1000),
});

export async function POST(request: Request) {
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Please log in." }, { status: 401 });

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Ask a question (up to 1000 characters)." }, { status: 400 });
  const { question } = parsed.data;
  let sessionId = parsed.data.sessionId ?? null;
  let session: { id: string; title: string; updated_at: string } | null = null;

  // Earlier turns of this session, so follow-up questions make sense.
  let history: HistoryTurn[] = [];
  if (sessionId) {
    const { data: existing } = await supabase.from("chat_sessions").select("id").eq("id", sessionId).maybeSingle();
    if (!existing) return NextResponse.json({ error: "Chat not found." }, { status: 404 });
    const { data: rows } = await supabase
      .from("chat_messages")
      .select("role, content")
      .eq("session_id", sessionId)
      .order("created_at", { ascending: false })
      .limit(6);
    history = (rows ?? []).reverse() as HistoryTurn[];
  } else {
    const title = question.length > 60 ? `${question.slice(0, 57).trimEnd()}...` : question;
    const { data, error } = await supabase
      .from("chat_sessions")
      .insert({ user_id: user.id, title })
      .select("id, title, updated_at")
      .single();
    if (error || !data) return NextResponse.json({ error: "Could not start a chat." }, { status: 500 });
    session = data;
    sessionId = data.id;
  }

  const { data: userMessage, error: userErr } = await supabase
    .from("chat_messages")
    .insert({ session_id: sessionId, user_id: user.id, role: "user", content: question })
    .select("id, role, content, status, sources, created_at")
    .single();
  if (userErr) return NextResponse.json({ error: "Could not save your question." }, { status: 500 });

  let result;
  try {
    result = await answerQuestion(question, history);
  } catch (err) {
    console.error("answerQuestion failed", err);
    return NextResponse.json(
      { error: "The assistant is not available right now. Please try again.", sessionId, session, userMessage },
      { status: 502 },
    );
  }

  const { data: assistantMessage, error: botErr } = await supabase
    .from("chat_messages")
    .insert({
      session_id: sessionId,
      user_id: user.id,
      role: "assistant",
      content: result.answer,
      status: result.status,
      sources: result.sources,
    })
    .select("id, role, content, status, sources, created_at")
    .single();
  if (botErr) return NextResponse.json({ error: "Could not save the answer." }, { status: 500 });

  await supabase.from("chat_sessions").update({ updated_at: new Date().toISOString() }).eq("id", sessionId);

  return NextResponse.json({ sessionId, session, userMessage, assistantMessage });
}
