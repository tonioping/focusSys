
import { GoogleGenAI, Type } from "@google/genai";
import { Item, ItemType } from "../types.ts";

const GEMINI_FLASH = "gemini-3-flash-preview";
const GEMINI_PRO = "gemini-3-pro-preview";

/**
 * Initialise le client GenAI.
 * Utilise la clé injectée via l'environnement.
 */
const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
      throw new Error("L'intelligence artificielle n'est pas configurée. Ajoutez une clé API Gemini dans les paramètres ou les variables d'environnement.");
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Gère les erreurs d'API.
 */
const handleAiError = async (error: any) => {
    console.error("Gemini Service Error:", error);
    // On ne tente l'ouverture automatique que si on est sûr d'être dans AI Studio
    // @ts-ignore
    const aiStudio = window.aistudio;
    if (error.message?.includes("Requested entity was not found") && aiStudio?.openSelectKey) {
        await aiStudio.openSelectKey();
    }
    throw error;
};

export const refineItemWithGemini = async (item: Item): Promise<string> => {
  try {
    const ai = getAiClient();
    const prompt = item.type === ItemType.IDEA 
      ? `Affiner : "${item.title}". Contexte: "${item.description || ''}". 2 phrases max.`
      : `Optimise ce titre de tâche : "${item.title}".`;

    const response = await ai.models.generateContent({ 
      model: GEMINI_FLASH, 
      contents: prompt 
    });
    return response.text || "";
  } catch (error) {
    return handleAiError(error);
  }
};

export const decomposeTaskWithGemini = async (title: string, description: string): Promise<{title: string, description: string}[]> => {
  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: GEMINI_FLASH,
      contents: `Décompose en 3 à 5 sous-tâches : "${title}". Contexte: "${description || ''}".`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
           type: Type.ARRAY,
           items: {
             type: Type.OBJECT,
             properties: {
               title: { type: Type.STRING },
               description: { type: Type.STRING }
             },
             required: ["title", "description"]
           }
        }
      }
    });

    return response.text ? JSON.parse(response.text) : [];
  } catch (error) {
    return handleAiError(error);
  }
};

export interface ResearchResult {
  text: string;
  sources: { title: string; uri: string }[];
}

export const researchIdeaWithSearch = async (query: string): Promise<ResearchResult> => {
  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: GEMINI_PRO,
      contents: `Recherche experte sur : "${query}".`,
      config: { tools: [{ googleSearch: {} }] },
    });
    
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || "Référence Web",
      uri: chunk.web?.uri || ""
    })).filter((s: any) => s.uri) || [];
    
    return { text: response.text || "", sources };
  } catch (error) {
    return handleAiError(error);
  }
};
