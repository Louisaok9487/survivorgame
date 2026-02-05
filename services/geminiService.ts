import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateLore = async (charClass: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Write a short, dark, gothic 2-sentence prophecy for a ${charClass} entering a cursed dungeon. Style: Diablo-esque.`,
    });
    return response.text || "Darkness awaits.";
  } catch (error) {
    console.error("Lore Gen Error", error);
    return "The ancient scrolls are unreadable.";
  }
};