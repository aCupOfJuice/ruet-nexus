import { GoogleGenAI } from "@google/genai";

let aiInstance: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY environment variable is not set. AI features may return fallback responses.");
    }
    aiInstance = new GoogleGenAI({
      apiKey: apiKey || "dummy-key",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

const FALLBACK_MODELS = [
  "gemini-3.7-flash",
  "gemini-3.1-flash-lite",
];

export async function generateJsonWithFallback<T = any>(
  prompt: string,
  systemInstruction?: string
): Promise<T | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }

  const ai = getGeminiClient();

  for (const model of FALLBACK_MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            systemInstruction: systemInstruction || undefined,
          },
        });

        const text = response.text;
        if (text) {
          // Clean JSON in case of markdown formatting
          const cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();
          return JSON.parse(cleanText) as T;
        }
      } catch (err: any) {
        console.warn(`[Gemini API] Error with model ${model} (attempt ${attempt + 1}):`, err?.message || err);
        // If 503 (high demand) or 429 (rate limit), wait briefly before retrying or switching models
        const status = err?.status || err?.code;
        const msg = String(err?.message || "");
        if (status === 503 || status === 429 || msg.includes("503") || msg.includes("high demand") || msg.includes("UNAVAILABLE")) {
          await new Promise((resolve) => setTimeout(resolve, 800 * (attempt + 1)));
          continue;
        }
        // For other errors, break and try next fallback model
        break;
      }
    }
  }

  return null;
}
