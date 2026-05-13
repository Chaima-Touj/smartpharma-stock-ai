import { SMARTPHARMA_ASSISTANT_SYSTEM_PROMPT } from "./assistant-prompts";

type AssistantMessage = {
  role: "user" | "assistant";
  content: string;
};

export class OpenRouterMissingKeyError extends Error {
  constructor() {
    super("OPENROUTER_API_KEY is missing");
  }
}

export async function callOpenRouter({
  messages,
  context
}: {
  messages: AssistantMessage[];
  context: string;
}) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new OpenRouterMissingKeyError();
  }

  const model = process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini";

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001",
      "X-Title": "SmartPharma Stock AI"
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      max_tokens: 700,
      messages: [
        { role: "system", content: SMARTPHARMA_ASSISTANT_SYSTEM_PROMPT },
        { role: "system", content: `Current application context, JSON only:\n${context}` },
        ...messages
      ]
    })
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`OpenRouter error ${response.status}: ${text}`);
  }

  const payload = await response.json();
  const content = payload?.choices?.[0]?.message?.content;
  if (!content || typeof content !== "string") {
    throw new Error("OpenRouter returned an empty assistant message");
  }

  return content;
}
