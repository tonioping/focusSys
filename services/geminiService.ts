
import { GoogleGenAI, Type } from "@google/genai";
import { Item, ItemType } from "../types";
import { getSupabaseConfig } from "./supabaseClient";

const GEMINI_FLASH = "gemini-3-flash-preview";
const GEMINI_PRO = "gemini-3-pro-preview";

const getAI = () => {
  const { geminiKey } = getSupabaseConfig();
  if (!geminiKey || geminiKey.includes('votre_cle')) {
    throw new Error("API_KEY Gemini manquante. Veuillez la configurer dans les Secrets.");
  }
  return new GoogleGenAI({ apiKey: geminiKey });
};

export const refineItemWithGemini = async (item: Item): Promise<string> => {
  try {
    const ai = getAI();
    let prompt = "";
    if (item.type === ItemType.IDEA) {
        prompt = `Affiner l'idée suivante en tâche actionnable avec 3 critères d'acceptation : "${item.title}". Contexte: "${item.description}".`;
    } else if (item.type === ItemType.BLOCKER) {
        prompt = `Suggérer 3 stratégies pour débloquer : "${item.title}". Contexte: "${item.description}".`;
    } else {
        prompt = `Optimiser ce titre de tâche et définir le critère de succès "Done" : "${item.title}".`;
    }

    const response = await ai.models.generateContent({
      model: GEMINI_FLASH,
      contents: prompt,
    });

    return response.text || "Aucune suggestion.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Erreur : " + (error instanceof Error ? error.message : "Connexion à l'IA échouée.");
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
      contents: `Fais une recherche approfondie sur cette idée ou sujet : "${query}". Donne-moi un résumé structuré et les points clés.`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map((chunk: any) => ({
        title: chunk.web?.title || "Source",
        uri: chunk.web?.uri || ""
      })).filter((s: any) => s.uri) || [];

    return {
      text: response.text || "Pas de résultats.",
      sources
    };
  } catch (error) {
    console.error("Search Error:", error);
    return { text: "Erreur lors de la recherche : " + (error instanceof Error ? error.message : ""), sources: [] };
  }
};

export const generateProjectTasks = async (projectName: string, objective: string): Promise<string[]> => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: GEMINI_FLASH,
      contents: `Génère 6 tâches pour démarrer ce projet : "${projectName}". Objectif : "${objective}".`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
           type: Type.ARRAY,
           items: {
             type: Type.OBJECT,
             properties: { taskName: { type: Type.STRING } }
           }
        }
      }
    });

    if (response.text) {
        return JSON.parse(response.text).map((item: any) => item.taskName);
    }
    return [];
  } catch (error) {
    console.error("Task Gen Error:", error);
    return [];
  }
};
