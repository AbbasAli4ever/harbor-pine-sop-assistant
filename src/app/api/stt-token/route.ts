import { NextResponse } from "next/server";
import { getUser } from "@/lib/supabase/server";

/**
 * Gives the signed-in browser a short-lived Deepgram token for live speech-to-text.
 * The real DEEPGRAM_API_KEY never leaves the server.
 */
export async function POST() {
  const { user } = await getUser();
  if (!user) return NextResponse.json({ error: "Please log in." }, { status: 401 });

  const key = process.env.DEEPGRAM_API_KEY;
  if (!key) return NextResponse.json({ error: "Voice input is not set up." }, { status: 503 });

  const res = await fetch("https://api.deepgram.com/v1/auth/grant", {
    method: "POST",
    headers: { Authorization: `Token ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ ttl_seconds: 30 }),
    cache: "no-store",
  });
  if (!res.ok) {
    console.error("Deepgram grant failed", res.status, await res.text().catch(() => ""));
    return NextResponse.json({ error: "Voice input is not available right now." }, { status: 502 });
  }
  const data = (await res.json()) as { access_token: string; expires_in?: number };
  return NextResponse.json({ token: data.access_token }, { headers: { "Cache-Control": "no-store" } });
}
