# Two-Persona AI Chat

LLM-powered chat interface that can switch between Hitesh Choudhary-inspired and Piyush Garg-inspired teaching personas.

The backend is TypeScript + Express. The UI lives separately in `ui/` and is served by the same server.

## Features

- LLM-based chat using the OpenAI API.
- Persona switcher for Hitesh Choudhary and Piyush Garg.
- Separate conversation history per persona and browser session.
- Context-aware backend history with bounded message windows.
- Static frontend with responsive chat layout and formatted code blocks.
- Reset endpoint for clearing server-side context.

## Project Structure

```text
.
├── src/
│   ├── index.ts
│   └── controllers/chatController.ts
├── transcripts/
│   ├── Hitesh-Sir-transcript.txt
│   └── Piyush-Garg-transcript.txt
├── ui/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── package.json
└── tsconfig.json
```

## Setup

```bash
pnpm install
cp .env.example .env # or create .env manually
```

Required `.env` values:

```env
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4.1-mini
PORT=3333
```

## Run

Development:

```bash
pnpm dev
```

Production build:

```bash
pnpm build
pnpm start
```

Open `http://localhost:3333`. If that port is occupied, set another value, for example `PORT=4000 pnpm start`.

## API

`POST /api/chat`

```json
{
  "persona": "hitesh",
  "message": "JavaScript closures simple way me samjhao",
  "sessionId": "browser-session-id"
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

The project uses public-facing material only:

- Hitesh reference website: https://hitesh.ai/
- Piyush reference website: https://www.piyushgarg.dev/
- Existing transcript files in `transcripts/`, prepared from public YouTube-style educational content using speech-to-text.

The raw transcript text is used as style reference, not as facts to quote. The prompt also includes compact notes about each creator's public teaching focus, vocabulary, and communication pattern. This keeps the prompt useful without overloading every request with full source material.

## Prompt Engineering Strategy

Each persona prompt has three layers:

1. Shared safety and formatting rules: the assistant is a simulator, replies in Romanized Hinglish, avoids claiming to be the real person, and answers the user's question directly.
2. Persona-specific style targets: Hitesh is warmer, practical, fundamentals-first, and analogy-heavy; Piyush is calmer, precise, systems-oriented, and tradeoff-aware.
3. Transcript excerpts: bounded transcript snippets provide tone and pacing signals.

The prompt intentionally separates "useful answer" from "persona flavor" so the model does not produce empty catchphrases.

## Context Management

The browser stores local history per persona for UX continuity. The backend stores a bounded in-memory history per `sessionId + persona`, capped at the latest 16 messages. The client can also send its current history; the server sanitizes it and excludes transient UI messages such as `Typing...`.

This is enough for a demo deployment. For production, move histories to Redis or a database and add authentication/rate limits.

## Sample Conversations

Hitesh:

```text
User: JavaScript closures simple way me samjhao.
Assistant: Haanji, dekho closure ka simple funda hai: function apne outer scope ki values ko yaad rakh leta hai, even jab outer function finish ho gaya ho. Simple si baat, jaise ek backpack...
```

Piyush:

```text
User: Docker use karna kab worth hai?
Assistant: Let's understand the problem first. Docker tab useful hota hai jab aap environment ko reproducible banana chahte ho. Basically same app, same dependencies, same runtime...
```

## Deployment Notes

- Build with `pnpm build`.
- Start with `pnpm start`.
- Set `OPENAI_API_KEY`, `OPENAI_MODEL`, and `PORT` in the deployment environment.
- The Express server serves both `/api/*` and the static `ui/` files.
