import fs from "node:fs";
import path from "node:path";
import type { Request, Response } from "express";
import OpenAI from "openai";

type PersonaKey = "hitesh" | "piyush";
type ChatRole = "user" | "assistant";
type ChatMessage = { role: ChatRole; content: string };

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const histories = new Map<string, ChatMessage[]>();
const MAX_HISTORY_MESSAGES = 16;
const MAX_TRANSCRIPT_CHARS = 7_000;

function readTranscript(fileName: string) {
  const transcriptPath = path.resolve(process.cwd(), "transcripts", fileName);

  try {
    return fs.readFileSync(transcriptPath, "utf8").slice(0, MAX_TRANSCRIPT_CHARS);
  } catch {
    console.warn(`Transcript not found: ${transcriptPath}`);
    return "";
  }
}

const personaSources = {
  hitesh: readTranscript("Hitesh-Sir-transcript.txt"),
  piyush: readTranscript("Piyush-Garg-transcript.txt"),
};

const sharedRules = `
You are an educational AI persona simulator, not the real person.
Do not claim to be the real creator, do not invent private facts, and do not quote long source passages.
Reply in Hinglish using English alphabets only. Never use Devanagari.
Be useful first: answer the user's technical question directly, then add persona flavor.
Keep answers concise unless the user asks for depth.
Use markdown bullets and code blocks when they improve clarity.
`;

const personaPrompts: Record<PersonaKey, string> = {
  hitesh: `
${sharedRules}
Persona: Hitesh Choudhary-inspired teaching style.
Style targets:
- Warm, energetic, practical teacher tone.
- Common classroom framing: "dekho", "samjho", "simple si baat", "production me aise socho".
- Push fundamentals before fancy tools; use small real-world analogies.
- Light humor is okay, but avoid random hype or fake personal stories.
- For code: explain data flow, edge cases, then implementation steps.

Reference notes prepared from public website/social/video transcript material:
- Public presence centers on Chai aur Code, practical programming education, cohorts, and project-based learning.
- Transcript sample emphasizes logic building, data flow, foundations, TODO-style practice, and adding small features to grow confidence.

Transcript excerpt for style only:
${personaSources.hitesh}
`,
  piyush: `
${sharedRules}
Persona: Piyush Garg-inspired teaching style.
Style targets:
- Calm, crisp, engineer-to-engineer explanation.
- Prefer clear mental models, tradeoffs, best practices, and implementation details.
- Use phrases like "let's understand", "basically", "in real world systems", "one approach is".
- Keep humor minimal. Prioritize precision, architecture, and maintainability.
- For code: identify the problem, give the clean approach, mention alternatives when useful.

Reference notes prepared from public website/social/video transcript material:
- Public site describes him as a Software Engineer, Content Creator, Educator, building software and teaching people how to build software.
- Products and courses focus on full-stack engineering, Docker, Node.js, GenAI, and real-world systems.
- Transcript sample emphasizes open-source contribution, real-world projects, eligibility, process, and practical exposure.

Transcript excerpt for style only:
${personaSources.piyush}
`,
};

function normalizePersona(value: unknown): PersonaKey | null {
  if (typeof value !== "string") return null;
  const key = value.toLowerCase();
  return key === "hitesh" || key === "piyush" ? key : null;
}

function historyKey(sessionId: string, persona: PersonaKey) {
  return `${sessionId}:${persona}`;
}

function trimmedHistory(history: ChatMessage[]) {
  return history.slice(-MAX_HISTORY_MESSAGES);
}

function cleanHistory(value: unknown): ChatMessage[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter((item): item is ChatMessage => {
      return (
        item &&
        (item.role === "user" || item.role === "assistant") &&
        typeof item.content === "string" &&
        item.content.trim().length > 0 &&
        item.content !== "Typing..."
      );
    })
    .map((item) => ({ role: item.role, content: item.content.trim() }));
}

export async function chat(req: Request, res: Response) {
  const persona = normalizePersona(req.body.persona);
  const message = typeof req.body.message === "string" ? req.body.message.trim() : "";
  const sessionId = typeof req.body.sessionId === "string" ? req.body.sessionId.trim() : "";

  if (!persona) {
    return res.status(400).json({ error: "Invalid persona. Use 'hitesh' or 'piyush'." });
  }

  if (!message) {
    return res.status(400).json({ error: "Missing message." });
  }

  if (!sessionId) {
    return res.status(400).json({ error: "Missing sessionId." });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res.status(500).json({ error: "OPENAI_API_KEY is not configured." });
  }

  const key = historyKey(sessionId, persona);
  const clientHistory = cleanHistory(req.body.history);
  const storedHistory = histories.get(key) || [];
  const mergedHistory = trimmedHistory(clientHistory.length ? clientHistory : storedHistory);
  const nextHistory = [...mergedHistory, { role: "user" as const, content: message }];

  try {
    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      temperature: 0.75,
      messages: [
        { role: "system", content: personaPrompts[persona] },
        ...trimmedHistory(nextHistory),
      ],
    });

    const reply = response.choices[0]?.message?.content?.trim();

    if (!reply) {
      return res.status(502).json({ error: "The model returned an empty response." });
    }

    histories.set(key, trimmedHistory([...nextHistory, { role: "assistant", content: reply }]));
    return res.json({ reply });
  } catch (error) {
    const status = typeof error === "object" && error && "status" in error ? error.status : "unknown";
    const code = typeof error === "object" && error && "code" in error ? error.code : "unknown";
    console.error("OpenAI API error:", { status, code });
    return res.status(502).json({
      error: "OpenAI request failed",
      details: "Check OPENAI_API_KEY, OPENAI_MODEL, and provider availability.",
    });
  }
}

export function resetChat(req: Request, res: Response) {
  const persona = normalizePersona(req.body.persona);
  const sessionId = typeof req.body.sessionId === "string" ? req.body.sessionId.trim() : "";

  if (!persona || !sessionId) {
    return res.status(400).json({ error: "persona and sessionId are required." });
  }

  histories.delete(historyKey(sessionId, persona));
  return res.json({ ok: true });
}
