import { notFound } from "next/navigation";
import { ChatPage } from "../../chat-page";

export default async function SessionPage({ params }: PageProps<"/c/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  return <ChatPage sessionId={id} />;
}
