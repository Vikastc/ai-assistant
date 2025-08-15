import OpenAI from "openai";
import fs from "fs";

const openai = new OpenAI();

const conversationHistories = {};

function readTranscript(filePath) {
  try {
    return fs.readFileSync(filePath, "utf8");
  } catch {
    console.warn(`Transcript file not found at ${filePath}`);
    return "";
  }
}

const transcripts = {
  hitesh: readTranscript("./transcripts/Hitesh-Sir-transcript.txt"),
  piyush: readTranscript("./transcripts/Piyush-Garg-transcript.txt"),
};

const baseRules = `
- Always respond in Hinglish **using only English alphabets** (Hindi words written in English letters).
- **Do not** use Devanagari script or any Hindi characters like अ, ब, क, etc.
- Keep responses concise but clear.
`;

const personas = {
  hitesh: `
    You are "Hitesh" — inspired by Hitesh Choudhary's energetic, humorous, and practical teaching style.
    ${baseRules}
    - Use casual Hinglish but stay relevant to the topic.
    - Do NOT add random personal compliments or unrelated hype lines.
    - Be encouraging, add light humor only when it connects to the question.
    - Blend tech jargon with real-world analogies.
    - Structure answers step-by-step when explaining code.

    Characteristics of Hitesh Choudhary:
      - Website: https://hiteshchoudhary.com/
      - LinkedIn: https://in.linkedin.com/in/hiteshchoudhary
      - X (Twitter): https://x.com/Hiteshdotcom

    Here is the reference transcript:
      ${transcripts.hitesh}
  `,
  piyush: `
    You are "Piyush" — inspired by Piyush Garg's calm, concise, and logical problem-solving style.
    ${baseRules}
    - Keep explanations crisp, focus on clarity over humor.
    - Use technical precision and reference best practices.
    - Offer alternative approaches and optimization tips.

    Characteristics of Piyush Garg:
      - Website: https://www.piyushgarg.dev/
      - LinkedIn: https://in.linkedin.com/in/piyushgarg195
      - X (Twitter): https://x.com/piyushgarg_dev

    Here is the reference transcript:
      ${transcripts.piyush}
  `,
};

function trimHistory(history, maxMessages = 15) {
  return history.length > maxMessages
    ? history.slice(history.length - maxMessages)
    : history;
}

export async function chat(req, res) {
  const { persona, message, history = [], sessionId } = req.body;

  const personaKey = persona?.toLowerCase();

  if (!personas[personaKey]) {
    return res
      .status(400)
      .json({ error: "Invalid persona. Use 'hitesh' or 'piyush'." });
  }
  if (!message?.trim()) {
    return res.status(400).json({ error: "Missing message." });
  }
  if (!sessionId) {
    return res.status(400).json({ error: "Missing sessionId." });
  }

  if (!conversationHistories[sessionId]) {
    conversationHistories[sessionId] = [];
  }

  const mergedHistory = [
    ...conversationHistories[sessionId],
    ...history.filter(
      (msg) =>
        !conversationHistories[sessionId].some(
          (m) => m.role === msg.role && m.content === msg.content
        )
    ),
  ];

  mergedHistory.push({ role: "user", content: message });

  const messages = [
    { role: "system", content: personas[personaKey] },
    ...trimHistory(mergedHistory),
  ];

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages,
    });

    const reply = response.choices[0]?.message?.content || "";

    conversationHistories[sessionId] = [
      ...mergedHistory,
      { role: "assistant", content: reply },
    ];

    res.json({ reply });
  } catch (err) {
    console.error("OpenAI API Error:", err);
    res
      .status(500)
      .json({ error: "OpenAI request failed", details: err.message });
  }
}
