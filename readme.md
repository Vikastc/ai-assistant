# Persona Matrix

AI-powered chat app that simulates developer-education conversations in two selectable personas: Hitesh Choudhary-inspired and Piyush Garg-inspired.

The project is built as a TypeScript Express API plus a Vite/React UI with a clean dot-matrix visual theme.

## Features

- LLM-based chat using the OpenAI API.
- Persona switcher for Hitesh and Piyush.
- Context-aware conversations with bounded history.
- Romanized Hinglish responses for a natural Indian dev-education tone.
- Concise answer formatting with no markdown heading or bold clutter.
- 3 free server-key questions per browser session, then optional user API key.
- Responsive dot-matrix UI inspired by Nothing-style visual language.
- Vercel-ready API and static frontend configuration.

## Project Structure

```text
.
├── api/
│   └── index.ts                 # Vercel serverless API entry
├── src/
│   ├── app.ts                   # Express app and API routes
│   ├── index.ts                 # Local server + built UI serving
│   └── controllers/
│       └── chatController.ts    # Persona prompts, quota, OpenAI calls
├── transcripts/
│   ├── Hitesh-Sir-transcript.txt
│   └── Piyush-Garg-transcript.txt
├── ui/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       ├── components/
│       └── hooks/
├── vercel.json
└── package.json
```

## Setup

```bash
pnpm install
cp .env.example .env
```

Required `.env` values for server-key mode:

```env
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4.1-mini
PORT=3333
```

The app also supports user-supplied OpenAI keys from the UI after the free quota is used. User keys are stored in the browser and sent only with chat requests.

## Run Locally

Production-style local run:

```bash
pnpm build
pnpm start
```

Open `http://localhost:3333`.

API and UI hot reload in separate terminals:

```bash
pnpm dev:api
pnpm dev:ui
```

The Vite dev server proxies `/api` to `http://localhost:3333`.

## API

`POST /api/chat`

```json
{
  "persona": "hitesh",
  "message": "JavaScript closures simple way me samjhao",
  "sessionId": "browser-session-id",
  "history": []
}
```

Optional user-key mode:

```json
{
  "persona": "piyush",
  "message": "Docker volumes real world me kab use karte hain?",
  "sessionId": "browser-session-id",
  "apiKey": "sk-..."
}
```

`POST /api/chat/reset`

```json
{
  "persona": "hitesh",
  "sessionId": "browser-session-id"
}
```

## Persona Data Collection

Persona data was prepared from public-facing content:

- Official/reference sites: `https://hitesh.ai/` and `https://www.piyushgarg.dev/`
- Public educational videos and social-style language samples
- Existing transcript files under `transcripts/`

The transcripts are used as tone references, not as long quoted source material. The prompts summarize teaching style, vocabulary, pacing, and response structure.

## Prompt Engineering Strategy

The system prompt has four layers:

- Shared technical scope: only answer coding/software questions.
- Formatting rules: concise Romanized Hinglish, no markdown headings, no bold markers, no filler punchlines.
- Persona style: Hitesh is practical, warm, fundamentals-first; Piyush is crisp, systems-oriented, and tradeoff-aware.
- Transcript excerpts: bounded source snippets for tone and rhythm.

Responses are also sanitized server-side to remove markdown heading markers and bold markers if the model ignores formatting instructions.

## Context Management

- Browser stores chat history separately for each persona.
- Backend keeps a bounded in-memory history per `sessionId + persona`.
- The model receives only the latest 16 messages to control context size.
- Free quota is tracked per browser session when using the server API key.

This is demo-grade persistence. A production version should move sessions, quota, and history into Redis or a database.

## Sample Conversations

Hitesh:

```text
User: JavaScript closures simple way me samjhao.
Assistant: Haanji, closure simple si baat hai: function apne outer scope ke variables ko yaad rakh sakta hai...
```

Piyush:

```text
User: Docker volumes real world me kab use karte hain?
Assistant: Docker volumes tab use karte hain jab container ke data ko persist karna ho...
```

## Deployment

Vercel deployment is configured with `vercel.json`.

Required environment variables:

```env
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4.1-mini
```

Build command:

```bash
pnpm build:ui
```

Output directory:

```text
ui/dist
```

API routes are served from `api/index.ts`.
