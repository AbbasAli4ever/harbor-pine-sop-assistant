export type ChatSource = { sectionId: string; sop: string; section: string; quote: string };

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  status: "answered" | "partial" | "not_covered" | null;
  sources: ChatSource[];
  created_at: string;
  pending?: boolean;
  failed?: boolean;
};

export type ChatSessionRow = { id: string; title: string; updated_at: string };
