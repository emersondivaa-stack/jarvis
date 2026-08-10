# J.A.R.V.I.S — Personal AI Assistant

A cloud-hosted personal assistant: chat with Claude, talk to it with voice
(ElevenLabs), and it logs Calls/Notes/Clients/Campaigns/etc. into a database
you can browse in the side panel.

## What you're deploying

- **Vercel** — hosts the app, gives you a public URL
- **Supabase** — free Postgres database for your saved items
- **Anthropic API** — powers the assistant's replies
- **ElevenLabs API** — powers the spoken voice

Nothing runs locally after this — it's a real URL you can open from your phone.

---

## Step 1 — Get your accounts & keys

1. **Anthropic**: console.anthropic.com → Settings → API Keys → Create Key.
2. **ElevenLabs**: elevenlabs.io → sign in → profile icon → API Keys.
   (You pasted a key earlier in our chat — **regenerate a fresh one**, since the
   old one is no longer private.)
3. **Supabase**: supabase.com → New Project (pick any name/region, free tier).
   Once created, go to Project Settings → API and copy:
   - `Project URL` → this is `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → this is `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → this is `SUPABASE_SERVICE_ROLE_KEY` (keep secret!)
4. **Vercel**: vercel.com → sign up with GitHub.

## Step 2 — Set up the database

In Supabase: Project → SQL Editor → New query → paste the contents of
`supabase/schema.sql` from this project → Run.

## Step 3 — Push this code to GitHub

```bash
cd jarvis-assistant
git init
git add .
git commit -m "Initial JARVIS assistant"
```

Create a new empty repo on github.com (no README/gitignore), then:

```bash
git remote add origin https://github.com/YOUR_USERNAME/jarvis-assistant.git
git branch -M main
git push -u origin main
```

## Step 4 — Deploy on Vercel

1. vercel.com → Add New → Project → Import your `jarvis-assistant` repo.
2. Before clicking Deploy, open **Environment Variables** and add:

   | Key | Value |
   |---|---|
   | `ANTHROPIC_API_KEY` | your Anthropic key |
   | `ELEVENLABS_API_KEY` | your new ElevenLabs key |
   | `ELEVENLABS_VOICE_ID` | leave default, or pick one from ElevenLabs → Voices |
   | `NEXT_PUBLIC_SUPABASE_URL` | your Supabase project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your Supabase anon key |
   | `SUPABASE_SERVICE_ROLE_KEY` | your Supabase service role key |
   | `APP_PASSWORD` | any password you choose — this locks the whole app |

3. Click **Deploy**. In ~1 minute you'll get a live URL like
   `jarvis-assistant.vercel.app`.

## Step 5 — Use it

Open the URL, enter your `APP_PASSWORD`, and you're in. Type or use the mic
button to talk to it, and try: *"Log a call with Marcus about the Q3 audit"*
— it'll save that into the Call panel on the right.

## Making changes later

Edit files locally, then:
```bash
git add .
git commit -m "describe your change"
git push
```
Vercel redeploys automatically on every push.

## Notes / next steps

- The mic button uses your browser's built-in speech recognition (Chrome
  works best); it's not sent through ElevenLabs, only the spoken *replies* are.
- Email/campaign-reply ingestion (like the "Marcus Feld / Yasmin Choudhury"
  replies in your screenshot) needs a connected email account (Gmail API or
  similar) — that's a separate integration we can add once this base is live.
- `APP_PASSWORD` is single-user gating, not full multi-user auth. Fine for a
  personal assistant; let me know if you want real accounts later.
