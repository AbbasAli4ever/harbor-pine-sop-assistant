# Harbor & Pine SOP Assistant

A web app where a virtual assistant (VA) at a short-term rental company asks a question in plain English and gets a short answer taken **only** from the company's SOPs, with the SOP name and section it came from.

- **Live app:** https://harbor-pine-sop-assistant.vercel.app (test login: `abbasali44ever@gmail.com` / password sent with the submission)
- **Stack:** Next.js 16 (App Router) on Vercel, Vercel AI SDK 7 with OpenAI, Supabase (Auth + Postgres)

## What it does

| Requirement | How it is met |
|---|---|
| 1. Load the 10 SOPs, no code changes to add or edit one | Every `.md` file in [`sops/`](sops) is loaded at request time and split into sections at its `##` / `###` headings. Drop in a new file or edit one and it is picked up on the next question (redeploy on Vercel, since the files ship with the app). |
| 2. Simple page to ask questions | One chat page with a text box, suggestion chips and a sidebar of earlier chats. |
| 3. Answers only from the SOPs, with the source | The model returns structured output: a short answer plus citations (section id + a word-for-word quote). Each answer shows its sources as cards (SOP, section, and the quote when expanded). The server checks every citation and every figure before the answer is shown (see below). |
| 4. Says so when the SOPs don't cover it | The model must return `not_covered` when the SOPs don't answer the question, and the app shows a fixed "The SOPs don't cover this" message. Partly covered questions are labelled as such. |
| 5. Chat history per session | Each chat is a session stored in Supabase (`chat_sessions`, `chat_messages`). The sidebar lists them by date, and each one opens at `/c/<id>` with all earlier questions and answers. |
| 6. Login required | Supabase Auth with email and password. There is no public sign-up: accounts are created by an admin, and sign-ups are switched off in Supabase too, so the API can't be used to make one. `src/proxy.ts` redirects signed-out visitors to `/login`, and every page and API route checks the user again on the server. Row level security means a user can only read their own chats. |
| 7. Deployed | Vercel (link above). |

**Extra: voice input.** The mic button in the input bar uses Deepgram live speech-to-text (`nova-3`). Words appear in the box while you talk, and small level lines next to the mic move with your voice. The browser never sees the Deepgram key: `/api/stt-token` (login required) swaps it for a 30-second token, and the browser streams mic audio to Deepgram over a WebSocket with that token. Audio recorded while the connection opens is buffered, so the first words aren't lost.

## How it works

```
Question ──► /api/chat (checks login)
               │
               ├─ load SOPs from sops/*.md ──► sections with ids like "03-parking#3.2"
               ├─ last 6 turns of this chat (for follow-ups like "what about Bellview?")
               ├─ generateText + Output.object (AI SDK, OpenAI)
               │     returns { status, answer, citations: [{ sectionId, quote }] }
               ├─ verify in code
               │     • each sectionId exists
               │     • each quote really is in that section
               │     • every price, time and number in the answer appears in the cited sections
               │     fail ► one retry with the problem spelled out ► fail again ► "can't answer reliably"
               └─ save question + answer + sources to Supabase ──► UI
```

**Why the whole SOP set goes in the prompt.** The 10 SOPs are about 47 KB (roughly 12k tokens). Putting every section in the prompt is more reliable than picking a few with search, because the model can never miss the right section. If the SOP library grows past `SOP_CONTEXT_CHAR_BUDGET` (120k characters by default), the app switches to a BM25 keyword search (`src/lib/retrieve.ts`) and sends only the best 14 sections.

**Why the checks matter.** The prompt tells the model to use only the SOPs, but prompts aren't guarantees. The code-level checks catch the two failures that matter most here: a made-up source, and a made-up price, time or limit. Answers that fail are never shown.

### Main files

| Path | What it does |
|---|---|
| `sops/` | The SOP markdown files (the knowledge base) |
| `src/lib/sops.ts` | Loads and splits SOPs into sections, re-reads when files change |
| `src/lib/answer.ts` | Prompt, structured output, citation and figure checks |
| `src/lib/retrieve.ts` | BM25 keyword search, used only when the SOPs outgrow the prompt budget |
| `src/app/api/chat/route.ts` | Auth check, session and message storage, calls the answer engine |
| `src/proxy.ts` | Refreshes the Supabase session and redirects signed-out users |
| `supabase/migrations/0001_chat.sql` | Tables and row level security policies |
| `src/components/` | Chat UI, sidebar, moving wave background, Componentry signature |
| `src/hooks/use-deepgram.ts` + `src/app/api/stt-token/route.ts` | Live voice input |
| `scripts/eval.mts` | Test questions for the answer engine (`pnpm eval`) |

## Run it locally

Requirements: Node 20+, pnpm, a Supabase project, an OpenAI API key.

```bash
pnpm install
cp .env.example .env.local   # then fill in the values
```

`.env.local`:

```
OPENAI_API_KEY=sk-...
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
DEEPGRAM_API_KEY=<Deepgram key with the Member role>   # for voice input
# optional
OPENAI_MODEL=gpt-5.4-mini
OPENAI_REASONING_EFFORT=low
```

Create the tables: run `supabase/migrations/0001_chat.sql` in the Supabase SQL editor (or `supabase db push` with the CLI linked to your project).

Create users in Supabase **Authentication → Users → Add user** (tick "Auto confirm"). The app has no sign-up page. To match the live setup, also turn off **Authentication → Sign In / Providers → Allow new users to sign up**.

```bash
pnpm dev        # http://localhost:3000
```

### Test the answers

```bash
pnpm eval
```

Runs 17 real questions through the answer engine (covered, partly covered, not covered, a prompt-injection attempt and an off-topic question), a follow-up question that needs the earlier turn, and a check that the guard rejects a made-up price and a made-up quote. Last run: 19/19 as expected, about 2 to 5 seconds per answer.

### Adding or editing an SOP

Add or edit a markdown file in `sops/`. Use a `#` title (for example `# SOP 11: Pool and Hot Tub`) and `##` / `###` headings for sections. Nothing else is needed: section ids, source labels and the sidebar list all come from the file. Locally it is picked up on the next question; on Vercel, push the change and it redeploys.

## Known limitations

- **SOP updates on the live site need a redeploy.** The SOPs are files in the repo, so editing them on Vercel means a git push (no code change, but a deploy). An admin upload screen that stores SOPs in Supabase would remove that step.
- **Whole-library prompt.** Great for 10 SOPs, but cost grows with every SOP. Past the budget the app falls back to keyword search, which can miss sections that use different words from the question. Embeddings (pgvector) would be the next step for a large library.
- **The figure check is strict and simple.** It checks that each number in the answer appears in the cited sections. It does not understand meaning, so a real number used in the wrong context would pass, and an answer that writes a number differently from the SOP (for example "two" vs "2", or "noon" vs "12:00 PM") is checked only when written as digits.
- **Answers are not streamed.** The full answer is checked before it is shown, so the user sees a "Reading the SOPs..." state for a few seconds instead of text appearing word by word.
- **Follow-up questions use the last 6 messages** of the chat. Very long chats lose older context.
- **No roles or admin view.** Every signed-in user is a VA and sees only their own chats.
- **No rate limiting** beyond what OpenAI, Deepgram and Supabase enforce.
- **Voice input needs a browser with MediaRecorder and mic permission.** It is tuned for English.
- **Email and password only, admin-created accounts.** No sign-up, password reset screen or social login.
