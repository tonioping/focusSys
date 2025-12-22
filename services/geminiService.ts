import { GoogleGenAI, Type } from "@google/genai";
import { Item, ItemType } from "../types.ts";
import { getSupabaseConfig } from "./supabaseClient.ts";

const GEMINI_FLASH = "gemini-3-flash-preview";
const GEMINI_PRO = "gemini-3-pro-preview";

const getAI = () => {
  const { geminiKey } = getSupabaseConfig();
  if (!geminiKey) throw new Error("Clé API Gemini manquante.");
  return new GoogleGenAI({ apiKey: geminiKey });
};

export const refineItemWithGemini = async (item: Item): Promise<string> => {
  try {
    const ai = getAI();
    let prompt = item.type === ItemType.IDEA 
      ? `Affiner l'idée: "${item.title}". Contexte: "${item.description}".`
      : `Optimiser ce titre de tâche: "${item.title}".`;

    const response = await ai.models.generateContent({ model: GEMINI_FLASH, contents: prompt });
    return response.text || "Pas de suggestion.";
  } catch (error) {
    return "Erreur IA.";
  }
};

export interface ResearchResult {
  text: string;
  sources: { title: string; uri: string }[];
}

export const researchIdeaWithSearch = async (query: string): Promise<ResearchResult> => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: GEMINI_PRO,
      contents: `Recherche sur : "${query}". Résumé structuré.`,
      config: { tools: [{ googleSearch: {} }] },
    });
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || "Source",
      uri: chunk.web?.uri || ""
    })).filter((s: any) => s.uri) || [];
    return { text: response.text || "Pas de résultats.", sources };
  } catch (error) {
    return { text: "Erreur recherche.", sources: [] };
  }
};

export const generateProjectTasks = async (projectName: string, objective: string): Promise<string[]> => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: GEMINI_FLASH,
      contents: `Génère 6 tâches pour : "${projectName}". Objectif : "${objective}".`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
           type: Type.ARRAY,
           items: { type: Type.OBJECT, properties: { taskName: { type: Type.STRING } } }
        }
      }
    });
    return response.text ? JSON.parse(response.text).map((item: any) => item.taskName) : [];
  } catch (error) {
    return [];
  }
};