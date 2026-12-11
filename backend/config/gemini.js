import { GoogleGenAI } from "@google/genai";

let genAIClient = null;

/**
 * Returns a lazily initialized GoogleGenAI client, or null if GEMINI_API_KEY is unset.
 */
export function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!genAIClient) {
    genAIClient = new GoogleGenAI({ apiKey });
  }
  return genAIClient;
}
