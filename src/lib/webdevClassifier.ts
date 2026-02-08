import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export type WebDevGate = {
  allowed: boolean;
  category: "webdev" | "borderline" | "non_webdev" | "policy_risk";
  confidence: number;
  rewrite_as_webdev: string;
  reason_short: string;
};

export async function classifyWebDevOnly(userText: string): Promise<WebDevGate> {
  const model = process.env.OPENAI_CLASSIFIER_MODEL || "gpt-4o-mini";

  const response = await client.responses.create({
    model,
    input: [
      {
        role: "system",
        content:
          "You are a strict classifier. Determine whether the user message is about web development. " +
          "Web development includes HTML/CSS/JS/TS, frontend frameworks, Node/Express/Nest, APIs, databases for web apps, auth, web security, deployment, tooling. " +
          "If not webdev, set allowed=false and provide a short rewrite suggestion that turns it into a webdev question if possible.",
      },
      { role: "user", content: userText },
    ],
    text: {
      format: {
        type: "json_schema",
        name: "webdev_gate",
        strict: true,
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            allowed: { type: "boolean" },
            category: {
              type: "string",
              enum: ["webdev", "borderline", "non_webdev", "policy_risk"],
            },
            confidence: { type: "number" },
            rewrite_as_webdev: { type: "string" },
            reason_short: { type: "string" },
          },
          required: ["allowed", "category", "confidence", "rewrite_as_webdev", "reason_short"],
        },
      },
    },
    max_output_tokens: 120,
  });

  const raw = response.output_text || "{}";
  return JSON.parse(raw) as WebDevGate;
}
