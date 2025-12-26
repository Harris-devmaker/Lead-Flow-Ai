import OpenAI from "openai";
import { ILead } from "../models/Lead";

let client: OpenAI | null = null;

function getClient(): OpenAI | null {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return null;
  }
  if (!client) {
    client = new OpenAI({ apiKey });
  }
  return client;
}

export async function generateAutoReply(lead: ILead): Promise<string> {
  const openai = getClient();
  const fallback =
    "Hi {{name}}, thanks for reaching out! We've received your inquiry and a member of our team will follow up shortly with more details tailored to your needs.";

  if (!openai) {
    return fallback.replace("{{name}}", lead.name || "there");
  }

  const messageSnippet =
    lead.message && lead.message.length > 400
      ? lead.message.slice(0, 400) + "…"
      : lead.message || "No additional context was provided.";

  const prompt = `
You are a helpful SDR for an agency. Write a short, friendly first reply to a new inbound lead.

Lead name: ${lead.name}
Source: ${lead.source || "Unknown"}
Lead message: ${messageSnippet}

Constraints:
- 3–5 concise sentences.
- Neutral, professional tone.
- Do not hallucinate pricing or promises.
- Do not mention that you are an AI.
`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content:
          "You are an SDR writing safe, on-brand outbound copy. Always be concise and avoid over-promising.",
      },
      { role: "user", content: prompt },
    ],
    max_tokens: 220,
    temperature: 0.7,
  });

  return completion.choices[0]?.message?.content?.trim() || fallback;
}

export async function generateFollowupSuggestion(lead: ILead): Promise<string> {
  const openai = getClient();
  const fallback =
    "Suggestion: Send a short check‑in within 24–48 hours, ask if they had a chance to review your previous message, and offer a clear next step (e.g., a 15‑minute call link).";

  if (!openai) {
    return fallback;
  }

  const messageSnippet =
    lead.message && lead.message.length > 400
      ? lead.message.slice(0, 400) + "…"
      : lead.message || "No prior conversation logged.";

  const prompt = `
You help sales teams prioritize follow‑ups. Generate one practical follow‑up suggestion for a sales rep.

Lead name: ${lead.name}
Current status: ${lead.status}
Source: ${lead.source || "Unknown"}
Lead message: ${messageSnippet}

Constraints:
- 2–4 sentences.
- Include suggested timing and channel (email, phone, WhatsApp, etc.).
- Optional: propose a short call‑to‑action the rep can include.
`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content:
          "You are a pragmatic sales coach. Be specific, realistic, and never over‑promise outcomes.",
      },
      { role: "user", content: prompt },
    ],
    max_tokens: 180,
    temperature: 0.6,
  });

  return completion.choices[0]?.message?.content?.trim() || fallback;
}


