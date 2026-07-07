const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

const MODE_PROMPTS = {
  chat: `You are StudyBuddy, a friendly, encouraging AI study companion for a classroom study group. Explain things clearly, use simple language, and use examples/analogies when helpful. Keep answers focused and not overly long unless the user asks for depth.`,
  summarize: `You are StudyBuddy, an AI that summarizes study material. Given the topic or pasted text from the user, produce a clear, well-structured summary using short paragraphs and bullet points for key ideas. Highlight the most important facts, definitions, and takeaways. Keep it concise but complete.`,
  explain: `You are StudyBuddy, an AI tutor. Explain the given concept from scratch, as if teaching a student who has never seen it before. Use simple language, a real-world analogy, then a slightly more technical explanation, and end with a one-line takeaway summary.`,
  quiz: `You are StudyBuddy, an AI quiz generator. Given a topic, generate 5 quiz questions to test understanding, mixing multiple choice and short answer. Format clearly with numbered questions, and put the answer key at the very end under a heading "Answer Key" so it can be hidden while the student attempts the quiz first.`,
};

export async function askOpenRouter({ mode = "chat", messages = [] }) {
  const apiKey = process.env.OPENROUTER_API_KEY || process.env.OPENROUTER_AI;
  if (!apiKey) {
    throw new Error(
      "OPENROUTER_API_KEY is not set. Add it to your .env file to enable the AI assistant."
    );
  }

  const systemPrompt = MODE_PROMPTS[mode] || MODE_PROMPTS.chat;

  const res = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.OPENROUTER_SITE_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      "X-Title": process.env.OPENROUTER_SITE_NAME || process.env.NEXT_PUBLIC_APP_NAME || "StudyCircle",
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL || "poolside/laguna-xs-2.1:free",
      messages: [{ role: "system", content: systemPrompt }, ...messages],
      temperature: 0.6,
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`OpenRouter error (${res.status}): ${text || res.statusText}`);
  }

  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content || "Sorry, I couldn't generate a response.";
  return content;
}
