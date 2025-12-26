import { GoogleGenAI, Type } from "@google/genai";

// Le service n'est actif que si l'utilisateur est Premium
export const refineItemWithGemini = async (title: string, description: string) => {
  if (!process.env.API_KEY) return "Clé API manquante";
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Améliore ce titre et cette description de tâche pour un ingénieur : Titre: ${title}, Description: ${description}. Sois concis et technique.`,
  });
  return response.text;
};

// Upgrade to gemini-3-pro-preview for complex text tasks like reasoning/decomposition
export const decomposeTaskWithGemini = async (taskTitle: string) => {
  if (!process.env.API_KEY) return [];
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Décompose cette tâche en 3 à 5 sous-tâches concrètes et actionnables : "${taskTitle}".`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
          },
        },
      },
    },
  });
  
  try {
    // response.text is a getter, so we access it directly as a property
    const text = response.text;
    return text ? JSON.parse(text) : [];
  } catch (e) {
    return [];
  }
};