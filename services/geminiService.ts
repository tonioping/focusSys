import { GoogleGenAI, Type } from "@google/genai";
import { Item, ItemType } from "../types.ts";

const GEMINI_FLASH = "gemini-3-flash-preview";
const GEMINI_PRO = "gemini-3-pro-preview";

// Helper robuste pour récupérer les variables d'environnement
const getEnv = (key: string) => {
  // @ts-ignore
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    // @ts-ignore
    if (import.meta.env[key]) return import.meta.env[key];
    // @ts-ignore
    if (import.meta.env[`VITE_${key}`]) return import.meta.env[`VITE_${key}`];
  }
  if (typeof process !== 'undefined' && process.env) {
    if (process.env[key]) return process.env[key];
    if (process.env[`VITE_${key}`]) return process.env[`VITE_${key}`];
    if (process.env[`NEXT_PUBLIC_${key}`]) return process.env[`NEXT_PUBLIC_${key}`];
  }
  return '';
};

const getAI = () => {
  const apiKey = getEnv('API_KEY') || process.env.API_KEY; // Fallback to direct process.env for standard Node
  if (!apiKey) throw new Error("Clé API Gemini manquante. Vérifiez API_KEY ou VITE_API_KEY.");
  return new GoogleGenAI({ apiKey });
};

export const refineItemWithGemini = async (item: Item): Promise<string> => {
  try {
    const ai = getAI();
    let prompt = item.type === ItemType.IDEA 
      ? `Affiner l'idée: "${item.title}". Contexte: "${item.description}".`
      : `Optimiser ce titre de tâche: "${item.title}".`;

    const response = await ai.models.generateContent({ 
      model: GEMINI_FLASH, 
      contents: prompt 
    });
    return response.text || "Pas de suggestion.";
  } catch (error) {
    console.error("Gemini Refine Error:", error);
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
    console.error("Gemini Research Error:", error);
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
           items: { 
             type: Type.OBJECT, 
             properties: { 
               taskName: { type: Type.STRING } 
             },
             required: ["taskName"]
           }
        }
      }
    });
    
    if (response.text) {
      const data = JSON.parse(response.text);
      return Array.isArray(data) ? data.map((item: any) => item.taskName) : [];
    }
    return [];
  } catch (error) {
    console.error("Gemini Plan Error:", error);
    return [];
  }
};