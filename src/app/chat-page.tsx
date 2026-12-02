import { notFound, redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { loadSops } from "@/lib/sops";
import { ChatApp } from "@/components/chat-app";
import type { ChatMessage, ChatSessionRow } from "@/lib/types";

export async function ChatPage({ sessionId }: { sessionId: string | null }) {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");

  const [{ data: sessions }, sops] = await Promise.all([
    supabase.from("chat_sessions").select("id, title, updated_at").order("updated_at", { ascending: false }).limit(100),
    loadSops(),
  ]);

  let messages: ChatMessage[] = [];
  if (sessionId) {
    const { data } = await supabase
      .from("chat_messages")
      .select("id, role, content, status, sources, created_at")
      .eq("session_id", sessionId)
      .order("created_at", { ascending: true });
    if (!data || (data.length === 0 && !(sessions ?? []).some((s) => s.id === sessionId))) notFound();
    messages = data as ChatMessage[];
  }

  return (
    <ChatApp
      key={sessionId ?? "new"}
      email={user.email ?? ""}
      sessions={(sessions ?? []) as ChatSessionRow[]}
      sessionId={sessionId}
      initialMessages={messages}
      sops={sops.map((s) => ({ slug: s.slug, title: s.title, sections: s.sections.length }))}
    />
  );
}
